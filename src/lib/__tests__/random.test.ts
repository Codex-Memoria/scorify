import { describe, expect, it } from '@jest/globals';
import { weightedPick } from '@/lib/random';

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
