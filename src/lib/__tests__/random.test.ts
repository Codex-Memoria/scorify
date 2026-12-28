import { describe, expect, it } from '@jest/globals';
import { seededRandom, weightedPick } from '@/lib/random';

describe('seededRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = seededRandom('game-1');
    const b = seededRandom('game-1');
    const draws = Array.from({ length: 5 }, () => a());
    expect(Array.from({ length: 5 }, () => b())).toEqual(draws);
    expect(draws.every((d) => d >= 0 && d < 1)).toBe(true);
  });

  it('draws differently for another seed', () => {
    expect(seededRandom('game-1')()).not.toBe(seededRandom('game-2')());
  });
});

describe('weightedPick', () => {
  const items = [
    { id: 'a', weight: 1 },
    { id: 'b', weight: 3 },
  ];

  it('maps the roll onto the cumulated weights', () => {
    expect(
      weightedPick(
        items,
        (i) => i.weight,
        () => 0.2
      ).id
    ).toBe('a');
    expect(
      weightedPick(
        items,
        (i) => i.weight,
        () => 0.3
      ).id
    ).toBe('b');
  });

  it('gives the last item when rounding leaves the roll at zero', () => {
    const weights = [0.1, 0.2, 0.3];

    expect(
      weightedPick(
        weights,
        (w) => w,
        () => 1 - 2 ** -53
      )
    ).toBe(0.3);
  });

  it('skips a leading item of zero weight when the roll is 0', () => {
    expect(
      weightedPick(
        [0, 1],
        (w) => w,
        () => 0
      )
    ).toBe(1);
  });

  it('never gives a trailing item of zero weight when rounding leaves the roll at zero', () => {
    const almostOne = 1 - 2 ** -53;

    expect(
      weightedPick(
        [0.1, 0.2, 0.3, 0],
        (w) => w,
        () => almostOne
      )
    ).toBe(0.3);
  });

  it('refuses to pick among items that all weigh nothing', () => {
    expect(() =>
      weightedPick(
        [0, 0],
        (w) => w,
        () => 0.5
      )
    ).toThrow('Cannot pick: no item has a weight above 0');
  });

  it('refuses to pick from an empty list', () => {
    expect(() =>
      weightedPick(
        [],
        () => 1,
        () => 0.5
      )
    ).toThrow('Cannot pick: no item has a weight above 0');
  });
});
