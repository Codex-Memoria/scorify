import { describe, expect, it } from '@jest/globals';
import { countedPoints, DEAL_POINTS, dealWinner, manilleScores, shiftedPoints } from '@/domain/rulesets/manille/manille';

describe('Manille deal', () => {
  it('gives the winning team its points above 34', () => {
    expect(manilleScores({ points: 42, noTrump: false })).toEqual({ first: 8, second: 0 });
    expect(manilleScores({ points: 20, noTrump: false })).toEqual({ first: 0, second: 14 });
  });

  it('doubles the points without trumps', () => {
    expect(manilleScores({ points: 42, noTrump: true })).toEqual({ first: 16, second: 0 });
  });

  it('keeps the first team’s points between 0 and 68', () => {
    expect(manilleScores({ points: 70, noTrump: false })).toEqual({ first: 34, second: 0 });
    expect(manilleScores({ points: -5, noTrump: false })).toEqual({ first: 0, second: 34 });
  });

  it('scores nothing on a 34-34 deal', () => {
    expect(manilleScores({ points: 34, noTrump: true })).toEqual({ first: 0, second: 0 });
  });
});

describe('countedPoints', () => {
  it('adds up the cards and tricks a team counted', () => {
    // Two tens, an ace, a king and five tricks: 10 + 4 + 3 + 5.
    expect(countedPoints({ tens: 2, aces: 1, kings: 1, tricks: 5 })).toBe(22);
  });

  it('makes 68 with every card and trick, and caps each count', () => {
    expect(countedPoints({ tens: 4, aces: 4, kings: 4, queens: 4, jacks: 4, tricks: 8 })).toBe(DEAL_POINTS);
    expect(countedPoints({ tens: 9, tricks: -1 })).toBe(20);
  });
});

describe('dealWinner', () => {
  it('gives the deal to the team past 34, and to no one on a tie', () => {
    expect([dealWinner(40), dealWinner(30), dealWinner(34)]).toEqual([0, 1, undefined]);
  });
});

describe('shiftedPoints', () => {
  it('keeps the first team within the deal', () => {
    expect([shiftedPoints(60, 10), shiftedPoints(5, -10), shiftedPoints(30, 4)]).toEqual([DEAL_POINTS, 0, 34]);
  });
});
