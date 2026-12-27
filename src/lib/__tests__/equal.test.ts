import { describe, expect, it } from '@jest/globals';
import { sameData } from '@/lib/equal';

describe('sameData', () => {
  it('compares by content whatever the key order', () => {
    expect(sameData({ index: 1, scores: { a: 1, b: 2 } }, { scores: { b: 2, a: 1 }, index: 1 })).toBe(true);
    expect(sameData([{ a: 1 }, 2], [{ a: 1 }, 2])).toBe(true);
    expect(sameData({ a: 1, held: undefined }, { a: 1 })).toBe(true);
  });

  it('tells different content apart', () => {
    expect(sameData({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameData({ a: 1 }, { a: 1, b: 0 })).toBe(false);
    expect(sameData([1, 2], [2, 1])).toBe(false);
    expect(sameData([1], { 0: 1 })).toBe(false);
    expect(sameData(null, {})).toBe(false);
  });
});
