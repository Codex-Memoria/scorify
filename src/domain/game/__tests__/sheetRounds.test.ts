import { describe, expect, it } from '@jest/globals';
import { applicableRules } from '@/domain/game/applicableRules';
import { correctionSheet } from '@/domain/game/entrySheet';
import { rescoreRound } from '@/domain/game/rounds';
import { QUICK_RULES } from '@/domain/game/scoring';
import { appendSheet, replaceSheet } from '@/domain/game/sheetRounds';
import type { SheetEntries } from '@/domain/game/types';
import { aSheetGame, SHEET_LINES } from '@/test/aSheetGame';
import { bySeat } from '@/test/seats';

const SHEET: SheetEntries = bySeat({ a: { trees: 12, 'custom-1': 3, penalties: 5 }, b: { trees: 4 } });

const played = () => ({ ...aSheetGame(), rounds: appendSheet(aSheetGame(), SHEET) });

describe('appendSheet', () => {
  it('adds a round scored from the lines, which it keeps', () => {
    expect(appendSheet(aSheetGame(), SHEET)).toEqual([{ index: 1, scores: { a: 10, b: 4 }, sheet: SHEET }]);
  });

  it.each([
    ['a seat that is not at the table', bySeat({ c: { trees: 1 } })],
    ['a line the game does not have', bySeat({ a: { elk: 1 } })],
    ['a negative value on a subtracted line', bySeat({ a: { penalties: -1 } })],
  ])('refuses %s', (_name, sheet) => {
    expect(() => appendSheet(aSheetGame(), sheet)).toThrow('does not fit');
  });

  it('adds up every box of a line, the first of which goes by the line’s own id', () => {
    const game = aSheetGame({ rules: { sheetLines: [{ id: 'water' }, { id: 'animals', boxes: 3 }] } });
    const sheet = bySeat({ a: { water: 5, animals: 10, 'animals#3': 4 }, b: { 'animals#2': 7 } });

    expect(appendSheet(game, sheet)).toEqual([{ index: 1, scores: { a: 19, b: 7 }, sheet }]);
    expect(() => appendSheet(game, bySeat({ a: { 'animals#4': 1 } }))).toThrow('does not fit');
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
  it('is scored again from the sheet that replaces it', () => {
    const corrected = bySeat({ a: { trees: 1 }, b: { trees: 9 } });

    expect(replaceSheet(played(), 1, corrected)).toEqual([{ index: 1, scores: { a: 1, b: 9 }, sheet: corrected }]);
  });

  it('is corrected on the sheet, and loses its lines when typed over by hand', () => {
    const game = played();

    expect(correctionSheet(game, 1)).toBe('final');
    const [typed] = rescoreRound(game.rounds, 1, bySeat({ a: 20, b: 4 }));
    expect(typed).toEqual({ index: 1, scores: { a: 20, b: 4 } });
    expect(correctionSheet({ ...game, rounds: rescoreRound(game.rounds, 1, bySeat({ a: 20, b: 4 })) }, 1)).toBe('round');
  });
});

describe('the lines of a game', () => {
  it('are kept while it is scored at the end, and dropped otherwise', () => {
    const rules = { ...QUICK_RULES, sheetLines: SHEET_LINES };

    expect(applicableRules({ ...rules, finalScoring: true }).sheetLines).toEqual(SHEET_LINES);
    expect(applicableRules(rules)).not.toHaveProperty('sheetLines');
  });
});
