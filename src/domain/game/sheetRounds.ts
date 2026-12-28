import type { ParticipantId } from './ids';
import { appendRound, assertRoundExists } from './rounds';
import { validateScore } from './scoring';
import { lineValueError, sheetBoxes, sheetTotal } from './sheetLines';
import type { Game, GameRound, SheetEntries } from './types';

/**
 * Rounds put in or replaced by an end-of-game sheet, never by scores given apart from it: each seat's score is what its
 * lines add up to (decision 0042).
 */

/**
 * Each seat's total on `sheet`.
 * @throws Error when the sheet does not fit the game (a seat, a box or a value it cannot hold), which no screen enters.
 */
function sheetScores(game: Readonly<Game>, sheet: SheetEntries): Record<ParticipantId, number> {
  const { sheetLines = [] } = game.rulesSnapshot;
  const boxes = new Map(sheetBoxes(sheetLines).map((box) => [box.id, box]));
  const seats = new Set<string>(game.participants.map((p) => p.id));
  const fits = Object.entries(sheet).every(
    ([seat, values]) =>
      seats.has(seat) &&
      Object.entries(values).every(([id, value]) => {
        const box = boxes.get(id);

        return box !== undefined && lineValueError(value, box.line, game.rulesSnapshot) === null;
      })
  );
  if (!fits || sheetLines.length === 0) throw new Error(`The sheet does not fit game ${game.id}`);

  return Object.fromEntries(
    game.participants.map((p) => {
      const total = sheetTotal(sheetLines, sheet[p.id] ?? {});
      // The total stays out of the message: the error log never holds a score.
      if (validateScore(total, game.rulesSnapshot)) throw new Error(`The total of seat ${p.id} is refused by game ${game.id}`);

      return [p.id, total];
    })
  );
}

/** The rounds followed by the one `sheet` scores. */
export function appendSheet(game: Readonly<Game>, sheet: SheetEntries): GameRound[] {
  return appendRound(game.rounds, sheetScores(game, sheet), { sheet });
}

/**
 * The rounds with round `index` (1-based) scored again from `sheet`.
 * @throws Error when the game has no such round, or the sheet does not fit it.
 */
export function replaceSheet(game: Readonly<Game>, index: number, sheet: SheetEntries): GameRound[] {
  assertRoundExists(game, index);
  const replacement: GameRound = { index, scores: sheetScores(game, sheet), sheet };

  return game.rounds.map((round) => (round.index === index ? replacement : round));
}
