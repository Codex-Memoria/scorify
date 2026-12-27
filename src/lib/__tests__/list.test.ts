import { describe, expect, it } from '@jest/globals';
import { isPermutation, isPresent, itemAt, longestRun, moveItem, onlyItem } from '@/lib/list';

describe('isPresent', () => {
  it('refuses false, null and undefined, and keeps every other value, 0 and the empty text included', () => {
    expect([false, null, undefined, true, 0, '', 'a'].map((value) => isPresent(value))).toEqual([false, false, false, true, true, true, true]);
  });
});

describe('isPermutation', () => {
  it('accepts the same items in any order', () => {
    expect(isPermutation(['c', 'a', 'b'], ['a', 'b', 'c'])).toBe(true);
    expect(isPermutation([], [])).toBe(true);
  });

  it('refuses a missing, repeated or unknown item', () => {
    expect(isPermutation(['a', 'a', 'b'], ['a', 'b', 'c'])).toBe(false);
    expect(isPermutation(['a', 'b'], ['a', 'b', 'c'])).toBe(false);
    expect(isPermutation(['a', 'b', 'x'], ['a', 'b', 'c'])).toBe(false);
  });
});

describe('moveItem', () => {
  it.each([
    [1, -1, ['b', 'a', 'c']],
    [0, 1, ['b', 'a', 'c']],
    [1, 1, ['a', 'c', 'b']],
  ] as const)('swaps the item at %i with its neighbour in direction %i', (index, direction, expected) => {
    expect(moveItem(['a', 'b', 'c'], index, direction)).toEqual(expected);
  });

  it('leaves the ends alone', () => {
    const list = ['a', 'b'];

    expect(moveItem(list, 0, -1)).toBe(list);
    expect(moveItem(list, 1, 1)).toBe(list);
  });

  it('leaves a list alone for an index outside it', () => {
    const list = ['a', 'b'];

    expect(moveItem(list, 3, -1)).toBe(list);
    expect(moveItem(list, -1, 1)).toBe(list);
  });

  it('does not change the list it is given', () => {
    const list = Object.freeze(['a', 'b', 'c']);

    moveItem(list, 0, 1);

    expect(list).toEqual(['a', 'b', 'c']);
  });
});

describe('onlyItem', () => {
  it('gives the item of a one-item list, and nothing for none or several', () => {
    expect(onlyItem(['a'])).toBe('a');
    expect(onlyItem([])).toBeUndefined();
    expect(onlyItem(['a', 'b'])).toBeUndefined();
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
