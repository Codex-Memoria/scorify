import { describe, expect, it } from '@jest/globals';
import { rng } from '@/ui/scenes/rng';

/** The first `count` numbers the sequence of `seed` gives. */
const drawn = (seed: number, count: number): number[] => {
  const random = rng(seed);
  return Array.from({ length: count }, () => random());
};

describe('scene random sequence', () => {
  it('draws numbers from 0 up to but not including 1', () => {
    expect(drawn(4, 200).every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it('draws something for the seed 0, as a header with no insets gives it', () => {
    expect(drawn(0, 5).some((value) => value > 0)).toBe(true);
  });
});
