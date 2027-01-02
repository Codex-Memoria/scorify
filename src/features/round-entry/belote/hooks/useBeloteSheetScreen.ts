import { DEAL_REFUSAL_KEYS, dealLockOf, replaceDeal } from '@/domain/game/dealRounds';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { totals } from '@/domain/game/scoring';
import type { SeatPair } from '@/domain/game/seats';
import { seatPair } from '@/domain/game/seats';
import type { DealRecord, Game, Participant } from '@/domain/game/types';
import type { BeloteResult, Coinche, Trump } from '@/domain/rulesets/belote/belote';
import { CAPOT_CONTRACT, carriedPoints, clampedCardPoints, DEAL_POINTS, nextBid } from '@/domain/rulesets/belote/belote';
import { resultOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import type { CardPointsCardProps } from '@/features/round-entry/components/CardPointsCard';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';
import { gameBeforeDeal, initialDraftOf, recordOfDraft } from '@/features/round-entry/belote/utils/dealDraft';
import type { DealDraftControls } from './useDealDraft';
import { useDealDraft } from './useDealDraft';
import { useTrumpMark } from './useTrumpMark';
import type { TeamColumnView } from '@/features/round-entry/belote/utils/beloteSheet';
import { bidTitleOf, columnOf, verdictOf } from '@/features/round-entry/belote/utils/beloteSheet';

/** What the Belote and Coinche deal sheet shows, and what its controls do. */
export interface BeloteSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  /** What the validate button says: a deal is validated, a correction is saved. */
  readonly validateLabel: string;
  /** Why the correction cannot be saved as it stands, written under the button; none when it can. */
  readonly validateReason: string | undefined;
  readonly isCoinche: boolean;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly trump: Trump | undefined;
  readonly pickTrump: (trump: Trump) => void;
  readonly bid: CoincheBidView;
  /** Points a litige on the previous deal put back into play, which this deal's winner takes. */
  readonly carried: number;
  readonly columns: readonly TeamColumnView[];
  readonly split: CardPointsCardProps;
  readonly verdict: DealVerdictView;
}

/** The Coinche bid: its title, the contract and its steps, and the coinche. */
export interface CoincheBidView {
  readonly title: string;
  readonly text: string;
  readonly down: () => void;
  readonly up: () => void;
  readonly coinche: Coinche;
  readonly setCoinche: (coinche: Coinche) => void;
}

/**
 * The Belote or Coinche deal sheet of the route's game: the deal's facts in, both teams' scores out;
 * the unavailable view when the game is gone, over or not seated for two teams.
 */
export function useBeloteSheetScreen(): BeloteSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, editIndex, submitDeal, saving, exits, unavailableView } = useCalculatorSheet('belote');
  const name = useParticipantName();
  const mark = useTrumpMark();
  const { draft, latest, set, dispatch } = useDealDraft(() => initialDraftOf(game, editIndex));
  const teams = game && seatPair(game);
  if (!game || !teams) return unavailableView;
  // The route sends a round that cannot be reopened to free entry; a link that arrives here anyway finds no sheet, and why.
  const lock = editIndex === undefined ? undefined : dealLockOf(game, editIndex);
  if (lock) return { unavailable: 'wrongSheet', message: tr.errors[DEAL_REFUSAL_KEYS[lock]], close: exits.cancel };

  const earlier = gameBeforeDeal(game, editIndex);
  const isCoinche = game.rulesSnapshot.calculator === 'coinche';
  const carried = carriedPoints(earlier);
  const record = recordOfDraft(draft, teams, isCoinche);
  const result = record && resultOfDeal(game, record, carried);
  const refusalIn = (deal: Readonly<DealRecord> | undefined): string | undefined =>
    deal && editIndex !== undefined ? refusalOf(tr, game, editIndex, deal) : undefined;

  return {
    exits,
    title: editIndex === undefined ? tr.belote.title(game.rounds.length + 1) : tr.belote.editTitle(editIndex),
    validateLabel: editIndex === undefined ? tr.belote.validate : tr.belote.saveEdit,
    validateReason: refusalIn(record),
    isCoinche,
    saving,
    canValidate: record !== undefined,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = recordOfDraft(latest(), teams, isCoinche);
      const refusal = refusalIn(pressed);
      if (refusal !== undefined) announce(refusal);
      else if (pressed) submitDeal(pressed);
    },
    carried,
    verdict: verdictOf(tr, isCoinche, result),
    ...controlsOf(tr, { game, teams, name, mark, draft, set, dispatch, before: totals(earlier), scores: scoresOf(game, record, result) }),
  };
}

/** Why `record` cannot replace round `editIndex`, in words, as the service would refuse it; none when it can. */
function refusalOf(tr: Dict, game: Readonly<Game>, editIndex: number, record: Readonly<DealRecord>): string | undefined {
  const edit = replaceDeal(game, editIndex, record);

  return edit.ok ? undefined : tr.errors[DEAL_REFUSAL_KEYS[edit.reason]];
}

/** What the controls of the sheet are drawn from and change. */
interface ControlsInput extends Omit<DealDraftControls, 'latest'> {
  readonly game: Readonly<Game>;
  readonly teams: SeatPair;
  readonly name: NameOf;
  readonly mark: (trump: Trump) => string;
  /** What each seat totals before the deal. */
  readonly before: Readonly<Record<ParticipantId, number>>;
  /** What the deal scores, by seat, once a team takes. */
  readonly scores: Readonly<Record<ParticipantId, number>> | undefined;
}

/** The trump, the bid, the teams' columns and the split of card points, each with what a press on it does. */
function controlsOf(
  tr: Dict,
  { game, teams, name, mark, draft, set, dispatch, before, scores }: Readonly<ControlsInput>
): Pick<BeloteSheetView, 'trump' | 'pickTrump' | 'bid' | 'columns' | 'split'> {
  const { takerId, left, capot, contract, coinche, bonuses } = draft;
  const taker = game.participants.find((team) => team.id === takerId);
  const splitTeam = (team: Participant) => ({ name: name(team), color: team.color });

  return {
    trump: bonuses.trump,
    pickTrump: (trump) => dispatch({ type: 'pickTrump', trump }),
    bid: bidViewOf(tr, {
      takerName: taker && name(taker),
      trump: bonuses.trump && mark(bonuses.trump),
      contract,
      stepContract: (direction) => set((now) => ({ contract: nextBid(now.contract, direction) })),
      coinche,
      setCoinche: (next) => set({ coinche: next }),
    }),
    columns: game.participants.map((team) =>
      columnOf({ team, name, takerId, bonuses, scores, before, dispatch, onTake: () => set({ takerId: team.id }) })
    ),
    split: {
      teams: [splitTeam(teams[0]), splitTeam(teams[1])],
      left,
      onChange: (next) => set({ left: next }),
      onStep: (delta) => set((now) => ({ left: clampedCardPoints(now.left + delta) })),
      capot,
      onToggleCapot: (team) => set((now) => ({ capot: now.capot === team ? undefined : team })),
      capotOf: tr.belote.capotOf,
      total: DEAL_POINTS,
      note: tr.belote.cardPointsNote,
    },
  };
}

/** What `result`, the score of `record`, gives each seat; none until a team takes. */
function scoresOf(
  game: Readonly<Game>,
  record: Readonly<DealRecord> | undefined,
  result: BeloteResult | undefined
): Readonly<Record<ParticipantId, number>> | undefined {
  const defense = record && game.participants.find((team) => team.id !== record.taker);

  return record && result && defense ? { [record.taker]: result.taker, [defense.id]: result.defense } : undefined;
}

/** The bid's state and setters, and the taker and trump its title names. */
interface BidInput {
  readonly takerName: string | undefined;
  /** The trump's mark, once chosen. */
  readonly trump: string | undefined;
  readonly contract: number;
  /** Lowers or raises the contract to the next bid. */
  readonly stepContract: (direction: -1 | 1) => void;
  readonly coinche: Coinche;
  readonly setCoinche: (coinche: Coinche) => void;
}

/** The Coinche bid as its card shows it: the contract, with its trump in the title, and its steps. */
function bidViewOf(tr: Dict, { takerName, trump, contract, stepContract, coinche, setCoinche }: Readonly<BidInput>): CoincheBidView {
  const text = contract === CAPOT_CONTRACT ? tr.belote.capotBid : String(contract);
  return {
    title: bidTitleOf(tr, takerName, trump ? `${text} ${trump}` : text),
    text,
    down: () => stepContract(-1),
    up: () => stepContract(1),
    coinche,
    setCoinche,
  };
}
