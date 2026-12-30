import { describe, expect, it } from '@jest/globals';
import type { Dart } from '@/domain/game/types';
import { checkouts, dartsGoal, dartsVisitLimits, isDart, isVisitOpen, MISS, playVisit, setupShots } from '@/domain/rulesets/darts/darts';

const S = (sector: number): Dart => ({ sector, ring: 'single' });
const D = (sector: number): Dart => ({ sector, ring: 'double' });
const T = (sector: number): Dart => ({ sector, ring: 'triple' });
const STANDARD = dartsGoal({});
const label = (darts: readonly Dart[]): string => darts.map((d) => `${d.ring[0]?.toUpperCase()}${d.sector}`).join(' ');

describe('dartsVisitLimits', () => {
  it('offers 5, 10 and 20 visits, with a game’s own limit in its place among them', () => {
    expect(dartsVisitLimits(undefined)).toEqual([5, 10, 20]);
    expect(dartsVisitLimits(10)).toEqual([5, 10, 20]);
    expect(dartsVisitLimits(7)).toEqual([5, 7, 10, 20]);
  });
});

describe('isDart', () => {
  it('accepts any ring of the sectors 1 to 20, the bull, the bullseye and a miss', () => {
    expect([T(20), D(1), S(25), D(25), MISS].every(isDart)).toBe(true);
  });

  it.each([
    ['a triple bull', T(25)],
    ['a double of the miss', D(0)],
    ['a sector above 20', S(21)],
    ['a sector below 1', S(-1)],
    ['a fractional sector', S(2.5)],
    ['a sector that is not a number', S(NaN)],
    ['an unknown ring', { sector: 20, ring: 'quadruple' }],
    ['a ring named like an Object property', { sector: 20, ring: 'constructor' }],
    ['another ring named like an Object property', { sector: 20, ring: 'toString' }],
    ['a sector typed as text', { sector: '20', ring: 'single' }],
    ['no dart at all', null],
  ])('refuses %s', (_name, dart) => {
    expect(isDart(dart)).toBe(false);
  });
});

describe('playVisit', () => {
  it('busts on a last dart that is not a double, unless the exit is straight', () => {
    expect(playVisit(40, [S(20), S(20)], STANDARD).bust).toBe(true);
    expect(playVisit(40, [S(20), S(20)], { ...STANDARD, exit: 'straight' }).finished).toBe(true);
  });

  it('leaves out the darts after the finishing one', () => {
    expect(playVisit(40, [D(20), T(20)], STANDARD)).toEqual({ points: 40, bust: false, finished: true });
  });

  it('undoes the opening double with the rest of a busted visit', () => {
    const doubleIn = { start: 101, entry: 'double', exit: 'double' } as const;

    expect(playVisit(101, [D(20), T(20)], doubleIn)).toEqual({ points: 0, bust: true, finished: false });
    expect(playVisit(101, [S(20)], doubleIn).points).toBe(0);
  });
});

describe('checkouts', () => {
  it('offers the best ways one dart longer beside a finish that needs the bull', () => {
    expect(checkouts(50, 3, 'double').map(label)).toEqual(['D25', 'S10 D20', 'S18 D16']);
    expect(checkouts(101, 3, 'double').map(label)).toEqual(['T17 D25', 'T20 S1 D20', 'T20 S9 D16']);
    expect(checkouts(50, 1, 'double').map(label)).toEqual(['D25']);
  });

  it('finishes on big singles under straight out, however many darts it takes', () => {
    expect(checkouts(20, 1, 'straight').map(label)).toEqual(['S20']);
    expect(checkouts(41, 3, 'straight').map(label)[0]).toBe('S20 S20 S1');
  });

  it('closes on a treble under master out, and on any dart under straight out', () => {
    expect(checkouts(60, 1, 'master').map(label)).toEqual(['T20']);
    expect(checkouts(5, 1, 'straight').map(label)).toEqual(['S5']);
  });
});

describe('setupShots', () => {
  it('stays on the treble 20, sets up on no double, and leaves a small double from a small odd score', () => {
    expect([setupShots(76, 1, 'double')[0], setupShots(136, 2, 'double')[0]].map((route) => label(route ?? []))).toEqual(['T20', 'T20 T20']);
    expect(setupShots(72, 1, 'double').map(label)).toEqual(['T16', 'T12', 'T20']);
    expect(setupShots(7, 1, 'double').map(label)).toEqual(['S3', 'S1', 'S5']);
    expect([setupShots(98, 1, 'double')[0], setupShots(158, 2, 'double')[0]].map((route) => label(route ?? []))).toEqual(['T20', 'T20 T20']);
  });

  it('has nothing to set up under straight out or out of a visit’s reach, and works each answer out once', () => {
    expect([setupShots(41, 1, 'straight'), setupShots(501, 3, 'double'), setupShots(41, 0, 'double')]).toEqual([[], [], []]);
    expect(setupShots(41, 1, 'double')).toBe(setupShots(41, 1, 'double'));
  });
});

describe('isVisitOpen', () => {
  it('takes another dart until the visit busts, finishes or has its three darts', () => {
    const going = { points: 60, bust: false, finished: false };

    expect([
      isVisitOpen(going, 2),
      isVisitOpen(going, 3),
      isVisitOpen({ ...going, bust: true }, 1),
      isVisitOpen({ ...going, finished: true }, 1),
    ]).toEqual([true, false, false, false]);
  });
});
