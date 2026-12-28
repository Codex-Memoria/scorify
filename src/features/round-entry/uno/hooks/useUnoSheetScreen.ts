import type { ParticipantId } from '@/domain/game/ids';
import { seatOf } from '@/domain/game/seats';
import type { Participant } from '@/domain/game/types';
import type { FlipSide, UnoCard, UnoCardValue, UnoScoring } from '@/domain/rulesets/uno/uno';
import { handPoints, UNO_DECK, UNO_FLIP_DECKS, unoScores, unoScoringOf } from '@/domain/rulesets/uno/uno';
import type { LatestReducer } from '@/hooks/useLatestReducer';
import { useLatestReducer } from '@/hooks/useLatestReducer';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { UnoSheetAction, UnoSheetState } from '@/features/round-entry/uno/utils/unoSheetReducer';
import { handOf, INITIAL_UNO_SHEET, unoSheetReducer } from '@/features/round-entry/uno/utils/unoSheetReducer';

/** What the Uno sheet shows and what its controls do. */
export interface UnoSheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly hint: string;
  readonly scoring: UnoScoring;
  /** The Uno Flip side in play; undefined for plain Uno, which has one. */
  readonly side?: FlipSide | undefined;
  readonly deck: readonly UnoCardValue[];
  readonly seats: readonly UnoSeat[];
  readonly canValidate: boolean;
  readonly pickOut: (participantId: ParticipantId) => void;
  readonly addCard: (participantId: ParticipantId, card: UnoCard) => void;
  readonly removeCard: (participantId: ParticipantId, index: number) => void;
  /** Turns the Uno Flip deck, once the player agrees to empty the hands already entered. */
  readonly flipTo: (side: FlipSide) => void;
  readonly validate: () => void;
}

/** A player's hand as entered, and what the round scores them. */
export interface UnoSeat {
  readonly seat: Participant;
  readonly name: string;
  readonly hasGoneOut: boolean;
  readonly hand: readonly UnoCard[];
  readonly pointsInHand: number;
  /** How many cards and points are left in the hand. */
  readonly summary: string;
  /** The round's score, once someone went out. */
  readonly score?: number | undefined;
}

/** The Uno and Uno Flip round: who went out and the cards left in the other hands in, each player's score out. */
export function useUnoSheetScreen(): UnoSheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('uno');
  const name = useParticipantName();
  const entry = useLatestReducer(unoSheetReducer, INITIAL_UNO_SHEET);
  const { drawn: state, latest, dispatch } = entry;
  const flipTo = useSidePicker(entry);
  if (!game) return unavailableView;

  const scoring = unoScoringOf(game.rulesSnapshot);
  const isFlip = game.rulesSnapshot.calculator === 'unoFlip';
  const deckIn = (now: UnoSheetState): readonly UnoCardValue[] => (isFlip ? UNO_FLIP_DECKS[now.side] : UNO_DECK);
  const deck = deckIn(state);
  const ids = game.participants.map((p) => p.id);
  const scores = roundScores(state, { ids, deck, scoring });
  // A card pressed changes the hand's count off screen: its new summary is said, as no live region shows it.
  const changeHand = (action: Extract<UnoSheetAction, { type: 'addCard' | 'removeCard' }>): void => {
    const next = dispatch(action);
    const hand = handOf(next, action.participantId);
    announce(tr.common.labelled(name(seatOf(game, action.participantId)), handSummary(tr, hand, handPoints(hand, deckIn(next)))));
  };
  return {
    exits,
    title: tr.uno.title(game.rounds.length + 1),
    saving,
    hint: hintOf(tr, scoring, state.outId),
    scoring,
    side: isFlip ? state.side : undefined,
    deck,
    seats: game.participants.map((p) => seatView(tr, state, { seat: p, name: name(p), deck, score: scores?.[p.id] })),
    canValidate: !!scores,
    pickOut: (participantId) => void dispatch({ type: 'pickOut', participantId }),
    addCard: (participantId, card) => changeHand({ type: 'addCard', participantId, card }),
    removeCard: (participantId, index) => changeHand({ type: 'removeCard', participantId, index }),
    flipTo,
    validate: () => {
      // The hands as they stand at the press, which can come before the last card is drawn.
      const pressed = latest();
      const pressedScores = roundScores(pressed, { ids, deck: deckIn(pressed), scoring });
      if (pressedScores) submit(pressedScores);
    },
  };
}

/** Turns the Flip deck to `side`, once confirmed when hands were already entered on the other side. */
function useSidePicker({ latest, dispatch }: LatestReducer<UnoSheetState, UnoSheetAction>): (side: FlipSide) => void {
  const tr = useT();
  const dialogs = useDialogs();
  const flipTo = async (side: FlipSide): Promise<void> => {
    const entered = Object.values(latest().hands).some((h) => h.length > 0);
    if (entered && !(await dialogs.confirm(tr.uno.sideChangeTitle, tr.uno.sideChangeBody, tr.uno.sideChangeConfirm))) return;
    dispatch({ type: 'flipTo', side });
  };
  return (side) => void flipTo(side);
}

/** What the scores of a round depend on besides the hands entered. */
interface RoundInput {
  readonly ids: readonly ParticipantId[];
  readonly deck: readonly UnoCardValue[];
  readonly scoring: UnoScoring;
}

/** Each player's score for the round, once someone went out. */
function roundScores(state: UnoSheetState, { ids, deck, scoring }: RoundInput): Record<ParticipantId, number> | undefined {
  if (!state.outId) return undefined;

  return unoScores(ids, { winnerId: state.outId, handPoints: Object.fromEntries(ids.map((id) => [id, pointsInHand(state, id, deck)])) }, scoring);
}

/** What the cards left to a player count: nothing for the one who went out. */
function pointsInHand(state: UnoSheetState, id: ParticipantId, deck: readonly UnoCardValue[]): number {
  return id === state.outId ? 0 : handPoints(handOf(state, id), deck);
}

function hintOf(tr: Dict, scoring: UnoScoring, outId: ParticipantId | undefined): string {
  if (scoring === 'ownHand') return tr.uno.ownHand;
  return outId ? tr.uno.hintHands : tr.uno.hintWinner;
}

/** What a player's card shows besides the hand entered, and the deck that gives the hand its points. */
interface SeatInput extends Pick<UnoSeat, 'seat' | 'name' | 'score'> {
  readonly deck: readonly UnoCardValue[];
}

function seatView(tr: Dict, state: UnoSheetState, { deck, ...player }: SeatInput): UnoSeat {
  const { id } = player.seat;
  const hasGoneOut = id === state.outId;
  const hand = handOf(state, id);
  const points = pointsInHand(state, id, deck);

  return { ...player, hasGoneOut, hand, pointsInHand: points, summary: hasGoneOut ? tr.uno.emptyHand : handSummary(tr, hand, points) };
}

/** How many cards and points a hand holds, or that it is empty. */
function handSummary(tr: Dict, hand: readonly UnoCard[], points: number): string {
  return hand.length === 0 ? tr.uno.emptyHand : tr.uno.handSummary(hand.length, points);
}
