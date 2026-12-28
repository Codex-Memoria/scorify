import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { seatOf } from '@/domain/game/seats';
import type { Participant } from '@/domain/game/types';
import type { Distance, MilleBornesResult, MilleBornesRun, Safety, SafetyHolders, TripBonuses } from '@/domain/rulesets/mille-bornes/milleBornes';
import { canLay, DISTANCE_CARDS, kmOf, runOf, SAFETY_CARDS, tripBonuses } from '@/domain/rulesets/mille-bornes/milleBornes';
import type {
  MilleBornesHand,
  MilleBornesSheetAction,
  MilleBornesSheetState,
} from '@/features/round-entry/mille-bornes/utils/milleBornesSheetReducer';
import {
  handOf,
  INITIAL_MILLE_BORNES_SHEET,
  milleBornesSheetReducer,
  playsOf,
} from '@/features/round-entry/mille-bornes/utils/milleBornesSheetReducer';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useLatestReducer } from '@/hooks/useLatestReducer';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';

/** What the 1000 Bornes sheet shows, and what its cards and switches do. */
export interface MilleBornesSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly sides: readonly MilleBornesSide[];
  readonly addKm: (sideId: ParticipantId, distance: Distance) => void;
  readonly resetKm: (sideId: ParticipantId) => void;
  readonly onTapSafety: (sideId: ParticipantId, card: Safety) => void;
  readonly finish: FinishView;
  readonly verdict: DealVerdictView;
}

/** A side's distance laid, its safeties and its score for the hand. */
export interface MilleBornesSide {
  readonly participant: Participant;
  readonly name: string;
  readonly km: number;
  readonly run: MilleBornesRun;
  /** Undefined while the hand cannot be scored. */
  readonly score: number | undefined;
  readonly distances: readonly DistanceCard[];
  readonly safeties: readonly SafetyCard[];
  /** The side at 1000 km, which the trip's bonuses are about. */
  readonly isFinished: boolean;
}

/** A distance card a side can lay, and how many it laid. */
export interface DistanceCard {
  readonly distance: Distance;
  readonly count: number;
  readonly canLay: boolean;
}

/** A safety card as one side sees it: laid by it, as a coup fourré, or held by another side. */
export interface SafetyCard {
  readonly card: Safety;
  readonly isMine: boolean;
  readonly isCoupFourre: boolean;
  readonly isElsewhere: boolean;
  /** The laid state (« posée », « coup fourré »), the name of the side holding the card, or « — » while it is in the deck. */
  readonly state: string;
}

/** The finished trip's bonuses: the delayed action ticked, a safe trip, a shut-out. */
export interface FinishView {
  readonly isDelayedAction: boolean;
  readonly toggleDelayedAction: () => void;
  readonly safeTrip: boolean;
  readonly shutOut: boolean;
}

/** What a side's card is read from: the hand entered and what it comes to. */
interface SideInput {
  readonly tr: Dict;
  readonly name: NameOf;
  readonly participants: readonly Participant[];
  readonly state: MilleBornesSheetState;
  readonly hand: MilleBornesHand;
}

interface SafetyInput {
  readonly card: Safety;
  readonly holders: SafetyHolders;
  readonly sideId: ParticipantId;
  readonly participants: readonly Participant[];
}

/** No trip bonus while nobody has reached 1000 km. */
const NO_TRIP: TripBonuses = { safeTrip: false, shutOut: false };

/** The 1000 Bornes sheet of the route's game: the distance cards and safeties each side laid in, their scores out. */
export function useMilleBornesSheetScreen(): MilleBornesSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('milleBornes');
  const name = useParticipantName();
  const participants = game?.participants ?? [];
  const ids = participants.map((p) => p.id);
  const { drawn: state, latest, dispatch } = useLatestReducer(milleBornesSheetReducer(ids), INITIAL_MILLE_BORNES_SHEET);
  if (!game) return unavailableView;

  const hand = handOf(state, ids);
  const { finisherId, result } = hand;
  const finisher = participants.find((p) => p.id === finisherId);
  // A distance card pressed moves the side's km off the button: the new distance is said, as no live region shows it.
  const changeKm = (action: Extract<MilleBornesSheetAction, { type: 'lay' | 'resetKm' }>): void => {
    const km = kmOf(playsOf(dispatch(action), action.sideId));
    announce(tr.common.labelled(name(seatOf(game, action.sideId)), tr.milleBornes.kmText(km)));
  };

  return {
    exits,
    title: tr.milleBornes.title(game.rounds.length + 1),
    saving,
    canValidate: result.ok,
    validate: () => {
      // The hand as it stands at the press, which can come before the last card is drawn.
      const { result: pressed } = handOf(latest(), ids);
      if (pressed.ok) submit(pressed.scores);
    },
    sides: participants.map((side) => sideOf(side, { tr, name, participants, state, hand })),
    addKm: (sideId, distance) => changeKm({ type: 'lay', sideId, distance }),
    resetKm: (sideId) => changeKm({ type: 'resetKm', sideId }),
    onTapSafety: (sideId, card) => void dispatch({ type: 'tapSafety', sideId, card }),
    finish: {
      isDelayedAction: hand.isDelayedAction,
      toggleDelayedAction: () => void dispatch({ type: 'toggleDelayedAction' }),
      ...(finisherId === undefined ? NO_TRIP : tripBonuses(hand.runs, finisherId)),
    },
    verdict: verdictOf(tr, result, finisher && name(finisher)),
  };
}

function sideOf(side: Participant, { tr, name, participants, state, hand }: Readonly<SideInput>): MilleBornesSide {
  const laid = playsOf(state, side.id);

  return {
    participant: side,
    name: name(side),
    km: kmOf(laid),
    run: runOf(laid, state.holders, side.id),
    score: hand.result.ok ? hand.result.scores[side.id] : undefined,
    distances: DISTANCE_CARDS.map((distance) => ({ distance, count: laid[distance] ?? 0, canLay: canLay(laid, distance) })),
    safeties: SAFETY_CARDS.map((card) => safetyOf(tr, name, { card, holders: state.holders, sideId: side.id, participants })),
    isFinished: hand.finisherId === side.id,
  };
}

function safetyOf(tr: Dict, name: NameOf, { card, holders, sideId, participants }: Readonly<SafetyInput>): SafetyCard {
  const held = holders[card];
  const isMine = held?.sideId === sideId;
  const isCoupFourre = isMine && held.coupFourre;
  const holder = held && !isMine ? participants.find((s) => s.id === held.sideId) : undefined;
  return {
    card,
    isMine,
    isCoupFourre,
    isElsewhere: holder !== undefined,
    state: safetyStateOf(tr, { isMine, isCoupFourre, holder: holder && name(holder) }),
  };
}

/** Laid as a coup fourré, laid, held by another side, or still in the deck. */
function safetyStateOf(
  tr: Dict,
  { isMine, isCoupFourre, holder }: Readonly<{ isMine: boolean; isCoupFourre: boolean; holder: string | undefined }>
): string {
  if (isCoupFourre) return tr.milleBornes.laidFourre;
  if (isMine) return tr.milleBornes.laid;
  return holder ?? '—';
}

/** Two sides at 1000 km cannot be; otherwise who finished, or nobody. */
function verdictOf(tr: Dict, result: MilleBornesResult, finisher: string | undefined): DealVerdictView {
  if (!result.ok) return { text: tr.milleBornes.twoFinishers, tone: 'danger' };
  if (finisher) return { text: tr.milleBornes.finished(finisher), tone: 'success' };
  return { text: tr.milleBornes.nobody, tone: 'muted' };
}
