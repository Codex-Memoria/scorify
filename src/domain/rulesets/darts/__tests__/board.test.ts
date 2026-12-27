import { describe, expect, it } from '@jest/globals';
import { neighbours, sectorIndex } from '@/domain/rulesets/darts/board';

describe('neighbours', () => {
  it('gives a sector between the ones either side of it, round the top', () => {
    expect([neighbours(20), neighbours(5), neighbours(6)]).toEqual([
      [5, 20, 1],
      [12, 5, 20],
      [13, 6, 10],
    ]);
  });

  it('refuses a number the board does not have', () => {
    expect(() => neighbours(25)).toThrow('25 is not a number of the board');
  });
});

describe('sectorIndex', () => {
  it('counts clockwise from 20 at the top', () => {
    expect([sectorIndex(20), sectorIndex(6), sectorIndex(5)]).toEqual([0, 5, 19]);
  });
});
