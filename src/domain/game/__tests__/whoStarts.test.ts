import { describe, expect, it } from '@jest/globals';
import { drawSeat, tossCoin } from '@/domain/game/whoStarts';

describe('who starts', () => {
  it('tosses heads or tails, one chance in two', () => {
    expect([tossCoin(0), tossCoin(0.49), tossCoin(0.5), tossCoin(0.99)]).toEqual(['heads', 'heads', 'tails', 'tails']);
  });

  it('draws each seat with the same chance', () => {
    expect([0, 0.24, 0.25, 0.99, 1].map((r) => drawSeat(r, 4))).toEqual([0, 0, 1, 3, 3]);
  });
});
