import { describe, expect, it } from '@jest/globals';
import { lineValueError } from '@/domain/game/sheetLines';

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
