import { describe, expect, it } from '@jest/globals';
import type { Band } from '@/domain/awards/titleBands';
import { BANDS, bandOf } from '@/domain/awards/titleBands';
import { MAX_PLAYERS } from '@/domain/game/playerRange';

/** The bands of seats with these ranks, in the order given. */
const bandsOf = (ranks: readonly number[]): Band[] => ranks.map((rank) => bandOf(rank, ranks.length, Math.max(...ranks)));

/** The bands of a table of `seats` apart, from first to last. */
const apart = (seats: number): Band[] => bandsOf(Array.from({ length: seats }, (_, i) => i + 1));

const W = 'winner';
const P = 'podium';
const M = 'middle';
const B = 'bottom';
const L = 'last';

describe('bandOf', () => {
  it.each([
    [1, [W]],
    [2, [W, L]],
    [3, [W, P, L]],
    [4, [W, P, P, L]],
    [5, [W, P, P, B, L]],
    [6, [W, P, P, M, B, L]],
    [7, [W, P, P, M, B, B, L]],
    [8, [W, P, P, M, M, B, B, L]],
  ] as const)('gives a table of %i seats its bands', (seats, bands) => {
    expect(apart(seats)).toEqual(bands);
  });

  it.each(Array.from({ length: MAX_PLAYERS - 8 }, (_, i) => i + 9))('keeps the shape of a table of %i seats', (seats) => {
    const bands = apart(seats);

    expect(bands.slice(0, 3)).toEqual([W, P, P]);
    expect(bands.at(-1)).toBe(L);
    // Past the podium, the bands only go down the table: middle, then bottom.
    expect(bands.slice(3, -1)).toEqual([...bands.slice(3, -1)].sort((a, b) => BANDS.indexOf(a) - BANDS.indexOf(b)));
    expect(bands.slice(3, -1)).not.toContain(P);
    // The upper half and one more place stay out of the bottom.
    expect(bands.filter((band) => band === W || band === P || band === M)).toHaveLength(Math.floor(seats / 2) + 1);
  });

  it('has no podium at a table of two and no middle below six seats', () => {
    for (let seats = 1; seats <= 5; seats++) expect(apart(seats)).not.toContain(M);
    expect(apart(2)).not.toContain(P);
  });

  it('has a bottom from five seats only', () => {
    for (let seats = 1; seats <= 4; seats++) expect(apart(seats)).not.toContain(B);
    expect(apart(5)).toContain(B);
  });

  it('has one winner and one last at every table of two seats or more', () => {
    for (let seats = 2; seats <= MAX_PLAYERS; seats++) {
      const bands = apart(seats);

      expect(bands.filter((band) => band === W)).toHaveLength(1);
      expect(bands.filter((band) => band === L)).toHaveLength(1);
    }
  });

  it('gives seats tied on a rank the same band', () => {
    expect(bandsOf([1, 1, 3, 4])).toEqual([W, W, P, L]);
    expect(bandsOf([1, 2, 2, 4])).toEqual([W, P, P, L]);
    expect(bandsOf([1, 2, 2, 2, 5])).toEqual([W, P, P, P, L]);
    expect(bandsOf([1, 2, 3, 4, 4, 6])).toEqual([W, P, P, M, M, L]);
    expect(bandsOf([1, 2, 3, 4, 5, 5, 5, 8])).toEqual([W, P, P, M, M, M, M, L]);
  });

  it('puts every seat tied for last in the last, however high the rank', () => {
    expect(bandsOf([1, 2, 3, 3])).toEqual([W, P, L, L]);
    expect(bandsOf([1, 2, 2, 2])).toEqual([W, L, L, L]);
    expect(bandsOf([1, 2, 3, 4, 4, 4])).toEqual([W, P, P, L, L, L]);
    expect(bandsOf([1, 2, 3, 4, 5, 6, 7, 7])).toEqual([W, P, P, M, M, B, L, L]);
  });

  it('gives everyone first place when all are tied', () => {
    expect(bandsOf([1, 1, 1])).toEqual([W, W, W]);
  });
});
