import { describe, expect, it } from '@jest/globals';
import { correctionSheet } from '@/domain/game/entrySheet';
import { rescoreRound } from '@/domain/game/rounds';
import { appendSheet } from '@/domain/game/sheetRounds';
import type { SheetEntries } from '@/domain/game/types';
import { aSheetGame } from '@/test/aSheetGame';
import { bySeat } from '@/test/seats';

const SHEET: SheetEntries = bySeat({ a: { trees: 12, 'custom-1': 3, penalties: 5 }, b: { trees: 4 } });

const played = () => ({ ...aSheetGame(), rounds: appendSheet(aSheetGame(), SHEET) });

describe('appendSheet', () => {
  it('adds up every box of a line, the first of which goes by the line’s own id', () => {
    const game = aSheetGame({ rules: { sheetLines: [{ id: 'water' }, { id: 'animals', boxes: 3 }] } });
    const sheet = bySeat({ a: { water: 5, animals: 10, 'animals#3': 4 }, b: { 'animals#2': 7 } });

    expect(appendSheet(game, sheet)).toEqual([{ index: 1, scores: { a: 19, b: 7 }, sheet }]);
    expect(() => appendSheet(game, bySeat({ a: { 'animals#4': 1 } }))).toThrow('does not fit');
  });

  it('multiplies what is counted on a line by the points of one', () => {
    const game = aSheetGame({
      rules: { sheetLines: [{ id: 'water' }, { id: 'nobles', pointsEach: 3 }, { id: 'penalties', pointsEach: 2, subtracts: true }] },
    });
    const sheet = bySeat({ a: { water: 5, nobles: 2, penalties: 1 }, b: { nobles: 1 } });

    expect(appendSheet(game, sheet)).toEqual([{ index: 1, scores: { a: 9, b: 3 }, sheet }]);
  });

  it('refuses a total below zero when the game counts no negatives, and keeps the total out of the error log', () => {
    const game = aSheetGame({ rules: { allowNegative: false } });

    expect(() => appendSheet(game, bySeat({ a: { penalties: 2 } }))).toThrow(`The total of seat a is refused by game ${game.id}`);
  });

  it('refuses any sheet for a game without lines', () => {
    expect(() => appendSheet(aSheetGame({ rules: { sheetLines: [] } }), {})).toThrow('does not fit');
  });
});

describe('a round scored from a sheet', () => {
  it('is corrected on the sheet, and loses its lines when typed over by hand', () => {
    const game = played();

    expect(correctionSheet(game, 1)).toBe('final');
    const [typed] = rescoreRound(game.rounds, 1, bySeat({ a: 20, b: 4 }));
    expect(typed).toEqual({ index: 1, scores: { a: 20, b: 4 } });
    expect(correctionSheet({ ...game, rounds: rescoreRound(game.rounds, 1, bySeat({ a: 20, b: 4 })) }, 1)).toBe('round');
  });
});
