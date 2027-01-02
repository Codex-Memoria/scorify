import { describe, expect, it } from '@jest/globals';
import { DEAL_POINTS, dealWinner, manilleScores, shiftedPoints } from '@/domain/rulesets/manille/manille';

describe('Manille deal', () => {
  it('keeps the first team’s points between 0 and 68', () => {
    expect(manilleScores({ points: 70, noTrump: false, contre: 'none' })).toEqual({ first: 34, second: 0 });
    expect(manilleScores({ points: -5, noTrump: false, contre: 'none' })).toEqual({ first: 0, second: 34 });
  });

  it('doubles the score for each contre, on top of a deal without trumps', () => {
    expect(manilleScores({ points: 42, noTrump: true, contre: 'surcontre' })).toEqual({ first: 64, second: 0 });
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
