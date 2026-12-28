import { describe, expect, it } from '@jest/globals';
import { isSheetLineKey, lineValueError, sheetTotal } from '@/domain/game/sheetLines';
import { SHEET_LINES } from '@/test/aSheetGame';

describe('sheetTotal', () => {
  it('adds the added lines, takes off the subtracted ones and counts an empty box as zero', () => {
    expect(sheetTotal(SHEET_LINES, { trees: 12, penalties: 5 })).toBe(7);
    expect(sheetTotal(SHEET_LINES, {})).toBe(0);
  });
});

describe('lineValueError', () => {
  it.each([
    ['a whole number on an added line', 4, {}, true, null],
    ['a negative number on an added line of a game counting negatives', -4, {}, true, null],
    ['a negative number on an added line of a game without negatives', -4, {}, false, 'negative'],
    ['a negative number on a subtracted line', -4, { subtracts: true }, true, 'negative'],
    ['half a point', 1.5, {}, true, 'notInteger'],
  ])('answers for %s', (_name, value, line, allowNegative, error) => {
    expect(lineValueError(value, line, { allowNegative })).toBe(error);
  });
});

describe('isSheetLineKey', () => {
  it('knows the lines the dictionaries name, and no other', () => {
    expect([isSheetLineKey('trees'), isSheetLineKey('custom-1'), isSheetLineKey('toString')]).toEqual([true, false, false]);
  });
});
