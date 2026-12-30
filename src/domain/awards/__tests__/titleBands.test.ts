import { describe, expect, it } from '@jest/globals';
import type { Band } from '@/domain/awards/titleBands';
import { bandOf } from '@/domain/awards/titleBands';

/** The bands of seats with these ranks, in the order given. */
const bandsOf = (ranks: readonly number[]): Band[] => ranks.map((rank) => bandOf(rank, ranks.length, Math.max(...ranks)));

const W = 'winner';
const P = 'podium';
const M = 'middle';
const B = 'bottom';
const L = 'last';

describe('bandOf', () => {
  it('puts every seat tied for last in the last, however high the rank', () => {
    expect(bandsOf([1, 2, 3, 3])).toEqual([W, P, L, L]);
    expect(bandsOf([1, 2, 2, 2])).toEqual([W, L, L, L]);
    expect(bandsOf([1, 2, 3, 4, 4, 4])).toEqual([W, P, P, L, L, L]);
    expect(bandsOf([1, 2, 3, 4, 5, 6, 7, 7])).toEqual([W, P, P, M, M, B, L, L]);
  });
});
