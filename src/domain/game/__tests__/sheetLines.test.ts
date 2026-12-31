import { describe, expect, it } from '@jest/globals';
import { lineValueError } from '@/domain/game/sheetLines';

describe('lineValueError', () => {
  it.each([
    ['a whole number on an added line', 4, { id: 'redRow' }, true, null],
    ['a negative number on a line that can go below zero', -4, { id: 'military' }, true, null],
    ['a negative number on a line the user named', -4, { id: 'custom-1', name: 'Bonus' }, true, null],
    ['a negative number on a line that never goes below zero', -4, { id: 'redRow' }, true, 'negative'],
    ['a negative number in a game without negatives', -4, { id: 'military' }, false, 'negative'],
    ['a negative number on a subtracted line', -4, { id: 'custom-1', name: 'Malus', subtracts: true }, true, 'negative'],
    ['half a point', 1.5, { id: 'military' }, true, 'notInteger'],
  ])('answers for %s', (_name, value, line, allowNegative, error) => {
    expect(lineValueError(value, line, { allowNegative })).toBe(error);
  });
});
