import { describe, expect, it } from '@jest/globals';
import { rng } from '@/ui/scenes/rng';

/** The first `count` numbers the sequence of `seed` gives. */
const drawn = (seed: number, count: number): number[] => {
  const random = rng(seed);
  return Array.from({ length: count }, () => random());
};

describe('scene random sequence', () => {
  it('gives the same sequence for the same seed', () => {
    expect(drawn(4, 5)).toEqual(drawn(4, 5));
  });

  it('gives another sequence for another seed', () => {
    expect(drawn(4, 5)).not.toEqual(drawn(5, 5));
  });

  it('draws numbers from 0 up to but not including 1', () => {
    expect(drawn(4, 200).every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it('draws something for the seed 0, as a header with no insets gives it', () => {
    expect(drawn(0, 5).some((value) => value > 0)).toBe(true);
  });
});
