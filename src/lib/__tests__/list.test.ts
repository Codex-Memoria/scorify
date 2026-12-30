import { describe, expect, it } from '@jest/globals';
import { isPermutation, isPresent, itemAt, longestRun, moveItem } from '@/lib/list';

describe('isPresent', () => {
  it('refuses false, null and undefined, and keeps every other value, 0 and the empty text included', () => {
    expect([false, null, undefined, true, 0, '', 'a'].map((value) => isPresent(value))).toEqual([false, false, false, true, true, true, true]);
  });
});

describe('isPermutation', () => {
  it('refuses a missing, repeated or unknown item', () => {
    expect(isPermutation(['a', 'a', 'b'], ['a', 'b', 'c'])).toBe(false);
    expect(isPermutation(['a', 'b'], ['a', 'b', 'c'])).toBe(false);
    expect(isPermutation(['a', 'b', 'x'], ['a', 'b', 'c'])).toBe(false);
  });
});

describe('moveItem', () => {
  it('leaves a list alone for an index outside it', () => {
    const list = ['a', 'b'];

    expect(moveItem(list, 3, -1)).toBe(list);
    expect(moveItem(list, -1, 1)).toBe(list);
  });
});

describe('itemAt', () => {
  it('gives the item at an index, and names what is missing past the end', () => {
    expect(itemAt(['a', 'b'], 1, 'round')).toBe('b');
    expect(() => itemAt(['a'], 3, 'round')).toThrow('round: no item at 3 of 1');
  });
});

describe('longestRun', () => {
  it.each([
    ['a run', [false, true, true, true, false], 3],
    ['a loss in the middle', [true, true, false, true, true, true], 3],
    ['no flags', [], 0],
    ['no true flag', [false, false], 0],
    ['only true flags', [true, true, true, true], 4],
  ])('counts the longest run of true in %s', (_, flags, expected) => {
    expect(longestRun(flags)).toBe(expected);
  });
});
