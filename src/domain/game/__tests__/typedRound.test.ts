import { describe, expect, it } from '@jest/globals';
import type { TypedRound } from '@/domain/game/typedRound';
import { isTypedFor } from '@/domain/game/typedRound';
import { bySeat, seatIds } from '@/test/seats';

const typed: TypedRound = { roundNumber: 3, editing: false, values: bySeat({ a: '10' }), entered: seatIds('a') };

describe('isTypedFor', () => {
  it('holds for the round, entered or corrected, that the scores were kept for', () => {
    expect(isTypedFor(typed, 3, false)).toBe(true);
    expect(isTypedFor({ ...typed, editing: true }, 3, true)).toBe(true);
  });

  it('fails for another round, or for the same round entered instead of corrected', () => {
    expect(isTypedFor(typed, 4, false)).toBe(false);
    expect(isTypedFor(typed, 3, true)).toBe(false);
  });
});
