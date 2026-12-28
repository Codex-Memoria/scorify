import { useRouter } from 'expo-router';
import { appendDeal, replaceDeal } from '@/domain/game/dealRounds';
import type { EntrySheet } from '@/domain/game/entrySheet';
import { canEnterOnSheet } from '@/domain/game/entrySheet';
import type { GameId } from '@/domain/game/ids';
import type { DealRecord, Game, GameRound, SheetEntries } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useEditedRound } from '@/features/round-entry/hooks/useEditedRound';
import { roundEndAfter, roundEndOfRounds } from '@/features/round-entry/utils/roundEnd';
import type { UnavailableReason, UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import type { RoundSubmit, SubmitOptions } from './useSubmitRound';
import { useSubmitRound } from './useSubmitRound';
import { useValidateRound } from './useValidateRound';

/** Where a calculator sheet leads out: back to the game, or to the same round in free entry. */
export interface SheetExits {
  readonly cancel: () => void;
  /** For a deal the calculator cannot express. */
  readonly freeEntry: () => void;
}

/** How a calculator sheet saves: whether it stays open until the game ends, and the words of the round's confirmation and failure. */
export interface CalculatorSheetOptions extends SubmitOptions {
  /** What the confirmation's way back says where the round has another name. */
  readonly backLabel?: string;
}

/** A calculator sheet's route game, the save of its round, its exits, and what shows in its place when it has no game. */
export interface CalculatorSheet extends Omit<RoundSubmit, 'submitDeal' | 'submitSheet'> {
  readonly id: GameId;
  readonly game: Game | undefined;
  /** The 1-based round the route asks to correct, none for a sheet that adds one. */
  readonly editIndex: number | undefined;
  /** Saves a deal as the next round, or in place of the round the route corrects. */
  readonly submitDeal: (deal: Readonly<DealRecord>) => void;
  /** Saves the end-of-game sheet as the next round, or in place of the round the route corrects, then runs `onSaved`. */
  readonly submitSheet: (sheet: SheetEntries, onSaved?: () => void) => void;
  readonly exits: SheetExits;
  readonly unavailableView: UnavailableSheetView;
}

/** The sheets that save a correction in place of the round the route names; any other adds a round, which would reopen a finished game. */
const CORRECTING_SHEETS: ReadonlySet<EntrySheet> = new Set<EntrySheet>(['belote', 'finishOrder']);

/**
 * A calculator sheet's route game and its round's save, which asks first when the round ends the game (decision 0012).
 * `unavailableView` stands in when the game is gone, not seated for `sheet` or over, unless the route corrects one of its
 * rounds on a sheet that corrects in place.
 */
export function useCalculatorSheet(sheet: EntrySheet, { backLabel, ...submitOptions }: Readonly<CalculatorSheetOptions> = {}): CalculatorSheet {
  const router = useRouter();
  const { id, game } = useRouteGame();
  const editIndex = useEditedRound();
  const name = useParticipantName();
  const validateRound = useValidateRound(backLabel);
  const { submit, submitDeal, submitSheet, saving } = useSubmitRound(id, submitOptions);
  const confirmedSubmit: RoundSubmit['submit'] = (scores, roundOptions = {}, onSaved) => {
    // The end-of-game sheet asks nothing more: its own button reads « Terminer la partie », under the winner it shows.
    const end = sheet !== 'final' && game ? roundEndAfter(game, scores, roundOptions, name) : undefined;
    validateRound({ end, save: () => submit(scores, roundOptions, onSaved) });
  };
  const confirmedSubmitDeal: CalculatorSheet['submitDeal'] = (deal) => {
    const rounds = game && roundsWithDeal(game, deal, editIndex);
    validateRound({ end: game && rounds && roundEndOfRounds(game, rounds, name), save: () => submitDeal(deal, editIndex) });
  };
  const correcting = editIndex !== undefined && correctsInPlace(sheet, game, editIndex);
  const fits = game !== undefined && (correcting || game.status === 'running') && canEnterOnSheet(sheet, game.participants.length);
  const exits: SheetExits = {
    cancel: () => router.back(),
    freeEntry: () =>
      router.replace({ pathname: '/game/[id]/round', params: { id, ...(editIndex === undefined ? {} : { edit: String(editIndex) }) } }),
  };
  const unavailableView: UnavailableSheetView = { unavailable: unavailableReason(game), close: exits.cancel };
  return {
    id,
    game: fits ? game : undefined,
    editIndex,
    exits,
    unavailableView,
    submit: confirmedSubmit,
    submitDeal: confirmedSubmitDeal,
    submitSheet: (entries, onSaved) => submitSheet(entries, editIndex, onSaved),
    saving,
  };
}

/** The rounds once `deal` is saved as the next round or in place of round `index`; none when it cannot replace it, which the save then refuses. */
function roundsWithDeal(game: Readonly<Game>, deal: Readonly<DealRecord>, index: number | undefined): GameRound[] | undefined {
  if (index === undefined) return appendDeal(game, deal);
  const edit = replaceDeal(game, index, deal);

  return edit.ok ? edit.rounds : undefined;
}

/** Whether `sheet` saves over round `index`; the end-of-game sheet only does for a round it can reopen line by line. */
function correctsInPlace(sheet: EntrySheet, game: Readonly<Game> | undefined, index: number): boolean {
  return CORRECTING_SHEETS.has(sheet) || (sheet === 'final' && game?.rounds[index - 1]?.sheet !== undefined);
}

/** Why a calculator sheet cannot show `game`: gone, over, or seated for another sheet. */
function unavailableReason(game: Game | undefined): UnavailableReason {
  if (!game) return 'missing';
  return game.status === 'finished' ? 'finished' : 'wrongSheet';
}
