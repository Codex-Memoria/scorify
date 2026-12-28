import { scoreStepOf, totalOf, totals as gameTotals } from '@/domain/game/scoring';
import { seatOf } from '@/domain/game/seats';
import type { Participant } from '@/domain/game/types';
import type { SkyjoGrid, SkyjoRound } from '@/domain/rulesets/skyjo/skyjo';
import { finisherDoubled, skyjoScores } from '@/domain/rulesets/skyjo/skyjo';
import { useLatestReducer } from '@/hooks/useLatestReducer';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';
import { gameOverOf, noticeOf, problemOf } from '@/features/round-entry/skyjo/utils/skyjoNotice';
import type { GridEntryMode, SkyjoSheetAction, SkyjoSheetState } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';
import {
  entryTotal,
  gridOf,
  INITIAL_SKYJO_SHEET,
  modeOf,
  skyjoSheetReducer,
  totalMovedBy,
} from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';

/** What the Skyjo sheet shows; its controls go through `dispatch`. */
export interface SkyjoSheet {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  /** The step of a typed total's buttons, the game's score step. */
  readonly step: number;
  /** Whether a typed total has quick buttons under it, the game's rule. */
  readonly quickButtons: boolean;
  /** Who wins the game, when this round makes someone reach the target. */
  readonly gameOverText?: string | undefined;
  readonly seats: readonly SkyjoSeat[];
  /** What the round still waits for: who ended it, then a grid or a total that does not hold. */
  readonly notice?: DealVerdictView | undefined;
  readonly canValidate: boolean;
  readonly dispatch: (action: SkyjoSheetAction) => void;
  readonly validate: () => void;
}

/** A player's round as entered, and what it scores. */
export interface SkyjoSeat {
  readonly seat: Participant;
  readonly name: string;
  readonly mode: GridEntryMode;
  readonly grid: SkyjoGrid;
  readonly text: string;
  readonly total: number;
  readonly isFinisher: boolean;
  /** The finisher's score doubled, someone else having as little or less. */
  readonly isDoubled: boolean;
  /** The round's score, once the finisher is known. */
  readonly score?: number | undefined;
  readonly before: number;
  /** The card the keypad enters on this grid, while it is open. */
  readonly editingIndex?: number | undefined;
}

/** The Skyjo round: each grid, card by card or as a total, and who ended the round in; the round's scores out. */
export function useSkyjoSheetScreen(): SkyjoSheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('skyjo');
  const name = useParticipantName();
  const { drawn: state, latest, dispatch } = useLatestReducer(skyjoSheetReducer, INITIAL_SKYJO_SHEET);
  if (!game) return unavailableView;

  const problemIn = (now: SkyjoSheetState): string | undefined => problemOf(tr, now, { players: game.participants, name });
  const problem = problemIn(state);
  const entries = roundOf(state, game.participants);
  const scores = entries ? skyjoScores(entries) : undefined;
  const isDoubled = !!entries && finisherDoubled(entries);
  const before = gameTotals(game);
  // A card from the keypad or a step button moves a total no field echoes: the new total is said.
  const change = (action: SkyjoSheetAction): void => {
    const participantId = totalMovedBy(latest(), action);
    const next = dispatch(action);
    if (participantId === undefined) return;
    const total = entryTotal(next, participantId);
    announce(tr.common.labelled(tr.skyjo.totalLabel(name(seatOf(game, participantId))), tr.format.score(total)));
  };
  return {
    exits,
    title: tr.skyjo.title(game.rounds.length + 1),
    saving,
    step: scoreStepOf(game.rulesSnapshot),
    quickButtons: game.rulesSnapshot.quickButtons,
    gameOverText: scores && gameOverOf(tr, { game, scores, name }),
    seats: game.participants.map((p) => ({
      ...entryOf(state, p),
      name: name(p),
      isDoubled: isDoubled && state.finisherId === p.id,
      score: scores?.[p.id],
      before: totalOf(before, p.id),
    })),
    notice: noticeOf(tr, state.finisherId, problem),
    canValidate: !!scores && !problem,
    dispatch: change,
    validate: () => {
      // The round as it stands at the press, which can come before the last card or step is drawn.
      const pressed = latest();
      const played = roundOf(pressed, game.participants);
      if (played && !problemIn(pressed)) submit(skyjoScores(played));
    },
  };
}

/** The round to score, once the player who ended it is known. */
function roundOf(state: SkyjoSheetState, seats: readonly Participant[]): SkyjoRound | undefined {
  if (!state.finisherId) return undefined;

  return { totals: Object.fromEntries(seats.map((p) => [p.id, entryTotal(state, p.id)])), finisherId: state.finisherId };
}

/** What a player entered for the round, and how. */
function entryOf(state: SkyjoSheetState, seat: Participant): Omit<SkyjoSeat, 'name' | 'isDoubled' | 'score' | 'before'> {
  return {
    seat,
    mode: modeOf(state, seat.id),
    grid: gridOf(state, seat.id),
    text: state.texts[seat.id] ?? '',
    total: entryTotal(state, seat.id),
    isFinisher: state.finisherId === seat.id,
    editingIndex: state.editing?.participantId === seat.id ? state.editing.index : undefined,
  };
}
