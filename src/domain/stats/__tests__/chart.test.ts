import { describe, expect, it } from '@jest/globals';
import { chartSeries, niceMax, repeatedColors, roundsAxis } from '@/domain/stats/chart';
import type { Scored } from '@/domain/game/scoring';
import { toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const game: Scored = {
  rulesSnapshot: {},
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
  ],
  rounds: [
    { index: 1, scores: bySeat({ a: 10, b: -5 }) },
    { index: 2, scores: bySeat({ a: 20 }) },
  ],
};

describe('chartSeries', () => {
  it('draws running totals from 0 before the first round, or each round on its own; a missing score counts as 0', () => {
    expect(chartSeries(game, 'cumul')).toEqual([
      [0, 10, 30],
      [0, -5, -5],
    ]);
    expect(chartSeries(game, 'round')).toEqual([
      [10, 20],
      [-5, 0],
    ]);
  });
});

describe('chartSeries, floored totals', () => {
  const floored: Scored = { ...game, rulesSnapshot: { floorAtZero: true } };

  it('draws the running totals brought back to zero, and the rounds as scored', () => {
    expect(chartSeries(floored, 'cumul')).toEqual([
      [0, 10, 30],
      [0, 0, 0],
    ]);
    expect(chartSeries(floored, 'round')).toEqual([
      [10, 20],
      [-5, 0],
    ]);
  });
});

describe('roundsAxis', () => {
  it('starts the running totals at round 0, one point further than the rounds played', () => {
    expect(roundsAxis('cumul', 3)).toEqual({ first: 0, last: 3, domain: [0, 3] });
    expect(roundsAxis('cumul', 1)).toEqual({ first: 0, last: 1, domain: [0, 1] });
  });

  it('starts the points per round at round 1', () => {
    expect(roundsAxis('round', 3)).toEqual({ first: 1, last: 3, domain: [1, 3] });
  });

  it('centres a single round of points on the scale', () => {
    expect(roundsAxis('round', 1)).toEqual({ first: 1, last: 1, domain: [0, 2] });
  });
});

describe('niceMax', () => {
  it('rounds the top of the axis up to three round steps', () => {
    expect(niceMax(7)).toBe(7.5);
    expect(niceMax(250)).toBe(300);
    expect(niceMax(300)).toBe(300);
    expect(niceMax(7.5)).toBe(7.5);
    expect(niceMax(301)).toBe(600);
    expect(niceMax(1400)).toBe(3000);
    expect(niceMax(0.7)).toBeCloseTo(0.75);
  });

  it('keeps an axis up to 10 when nothing is above 0', () => {
    expect(niceMax(0)).toBe(10);
    expect(niceMax(-40)).toBe(10);
  });
});

describe('repeatedColors', () => {
  it('marks every seat after the first with a given colour', () => {
    const seats = [
      { id: toParticipantId('a'), color: '#111111' },
      { id: toParticipantId('b'), color: '#222222' },
      { id: toParticipantId('c'), color: '#111111' },
      { id: toParticipantId('d'), color: '#111111' },
    ];
    expect([...repeatedColors(seats)]).toEqual(['c', 'd']);
  });
});
