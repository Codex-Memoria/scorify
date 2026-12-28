import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Dart } from '@/domain/game/types';
import {
  checkouts,
  dartPoints,
  dartsGoal,
  dartsSheetSettings,
  dartsStarts,
  dartsVisitLimits,
  withVisitLimit,
  firstScoringDart,
  isDart,
  isVisitOpen,
  MISS,
  playVisit,
  setupShots,
} from '@/domain/rulesets/darts/darts';

const S = (sector: number): Dart => ({ sector, ring: 'single' });
const D = (sector: number): Dart => ({ sector, ring: 'double' });
const T = (sector: number): Dart => ({ sector, ring: 'triple' });
const STANDARD = dartsGoal({});
const label = (darts: readonly Dart[]): string => darts.map((d) => `${d.ring[0]?.toUpperCase()}${d.sector}`).join(' ');

describe('dartsGoal', () => {
  it('plays 501, straight in, double out unless the table says otherwise', () => {
    expect(STANDARD).toEqual({ start: 501, entry: 'straight', exit: 'double' });
    expect(dartsGoal({ targetScore: 301, darts: { exit: 'master' } })).toEqual({ start: 301, entry: 'straight', exit: 'master' });
  });
});

describe('dartsStarts', () => {
  it('offers 301, 501 and 701, with a saved game’s own start in its place among them', () => {
    expect(dartsStarts(undefined)).toEqual([301, 501, 701]);
    expect(dartsStarts(501)).toEqual([301, 501, 701]);
    expect(dartsStarts(1001)).toEqual([301, 501, 701, 1001]);
    expect(dartsStarts(170)).toEqual([170, 301, 501, 701]);
  });
});

describe('dartsVisitLimits', () => {
  it('offers 5, 10 and 20 visits, with a game’s own limit in its place among them', () => {
    expect(dartsVisitLimits(undefined)).toEqual([5, 10, 20]);
    expect(dartsVisitLimits(10)).toEqual([5, 10, 20]);
    expect(dartsVisitLimits(7)).toEqual([5, 7, 10, 20]);
  });
});

describe('withVisitLimit', () => {
  it('sets the visit limit or takes it off, keeping the other variants', () => {
    expect(withVisitLimit({ ...QUICK_RULES, darts: { exit: 'master' } }, 10).darts).toEqual({ exit: 'master', visits: 10 });
    expect(withVisitLimit({ ...QUICK_RULES, darts: { exit: 'master', visits: 10 } }, undefined).darts).toEqual({ exit: 'master' });
  });
});

describe('dartsSheetSettings', () => {
  it('offers the ways to finish and opens on the board unless the table says otherwise', () => {
    expect(dartsSheetSettings({})).toEqual({ help: true, input: 'board' });
    expect(dartsSheetSettings({ darts: { help: false, input: 'keypad' } })).toEqual({ help: false, input: 'keypad' });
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

describe('dartPoints', () => {
  it('multiplies the sector by its ring, the bullseye being the double bull', () => {
    expect([dartPoints(T(20)), dartPoints(D(25)), dartPoints(S(25)), dartPoints(MISS)]).toEqual([60, 50, 25, 0]);
  });
});

describe('firstScoringDart', () => {
  const doubleIn = { ...STANDARD, entry: 'double' as const };

  it('scores from the first dart once the player is in, or under straight in', () => {
    expect(firstScoringDart(501, [T(20), S(5)], STANDARD)).toBe(0);
    expect(firstScoringDart(476, [T(20), S(5)], doubleIn)).toBe(0);
  });

  it('scores from the opening double under double in, the bullseye included, and from none without one', () => {
    expect(firstScoringDart(501, [T(20), MISS, D(25)], doubleIn)).toBe(2);
    expect(firstScoringDart(501, [T(20), MISS], doubleIn)).toBe(2);
  });
});

describe('playVisit', () => {
  it('takes the visit’s points off the score', () => {
    expect(playVisit(501, [T(20), T(20), S(20)], STANDARD)).toEqual({ points: 140, bust: false, finished: false });
  });

  it('finishes on a double that brings the score to exactly 0', () => {
    expect(playVisit(40, [D(20)], STANDARD)).toMatchObject({ points: 40, finished: true });
  });

  it('busts below 0', () => {
    expect(playVisit(40, [T(20)], STANDARD).bust).toBe(true);
  });

  it('busts at 1 under double out', () => {
    expect(playVisit(40, [S(19), S(20)], STANDARD).bust).toBe(true);
  });

  it('busts on a last dart that is not a double, unless the exit is straight', () => {
    expect(playVisit(40, [S(20), S(20)], STANDARD).bust).toBe(true);
    expect(playVisit(40, [S(20), S(20)], { ...STANDARD, exit: 'straight' }).finished).toBe(true);
  });

  it('busts at 1 under master out, but not under straight out', () => {
    expect(playVisit(21, [S(20)], { ...STANDARD, exit: 'master' }).bust).toBe(true);
    expect(playVisit(21, [S(20)], { ...STANDARD, exit: 'straight' })).toEqual({ points: 20, bust: false, finished: false });
  });

  it('leaves out the darts after the finishing one', () => {
    expect(playVisit(40, [D(20), T(20)], STANDARD)).toEqual({ points: 40, bust: false, finished: true });
  });

  it('lets a triple finish under master out', () => {
    expect(playVisit(60, [T(20)], { ...STANDARD, exit: 'master' }).finished).toBe(true);
  });

  it('counts nothing under double in until a first double', () => {
    const doubleIn = { ...STANDARD, entry: 'double' as const };

    expect(playVisit(501, [T(20), D(10), S(5)], doubleIn)).toEqual({ points: 25, bust: false, finished: false });
    expect(playVisit(501, [T(20)], doubleIn)).toEqual({ points: 0, bust: false, finished: false });
    expect(playVisit(476, [T(20)], doubleIn).points).toBe(60);
  });

  it('undoes the opening double with the rest of a busted visit', () => {
    const doubleIn = { start: 101, entry: 'double', exit: 'double' } as const;

    expect(playVisit(101, [D(20), T(20)], doubleIn)).toEqual({ points: 0, bust: true, finished: false });
    expect(playVisit(101, [S(20)], doubleIn).points).toBe(0);
  });
});

describe('checkouts', () => {
  it('suggests up to three finishes as the checkout charts do', () => {
    expect(checkouts(170, 3, 'double').map(label)).toEqual(['T20 T20 D25']);
    expect(checkouts(141, 3, 'double').map(label)[0]).toBe('T20 T19 D12');
    expect(checkouts(81, 2, 'double').map(label)).toEqual(['T19 D12', 'T15 D18', 'T17 D15']);
  });

  it('offers only the ways with the fewest darts', () => {
    expect(checkouts(40, 3, 'double').map(label)).toEqual(['D20']);
    expect(checkouts(100, 3, 'double').map(label)).toEqual(['T20 D20', 'D25 D25']);
  });

  it('sets up with a single before a treble, and leaves a preferred double rather than a small one', () => {
    expect(checkouts(60, 2, 'double').map(label)[0]).toBe('S20 D20');
    expect(checkouts(62, 2, 'double').map(label)[0]).toBe('T10 D16');
    expect(checkouts(41, 2, 'double').map(label)).toEqual(['S1 D20', 'S9 D16', 'S17 D12']);
    expect(checkouts(17, 2, 'double').map(label)[0]).toBe('S1 D8');
  });

  it('counts the bull as harder than a ring, to set up or to finish', () => {
    expect(checkouts(70, 2, 'double').map(label)).toEqual(['T10 D20', 'T18 D8', 'S20 D25']);
    expect(checkouts(124, 3, 'double').map(label)[0]).toBe('T20 T8 D20');
  });

  it('offers the best ways one dart longer beside a finish that needs the bull', () => {
    expect(checkouts(50, 3, 'double').map(label)).toEqual(['D25', 'S10 D20', 'S18 D16']);
    expect(checkouts(101, 3, 'double').map(label)).toEqual(['T17 D25', 'T20 S1 D20', 'T20 S9 D16']);
    expect(checkouts(50, 1, 'double').map(label)).toEqual(['D25']);
  });

  it('leaves 2 rather than an odd double', () => {
    expect(checkouts(7, 2, 'double').map(label)[0]).toBe('S3 D2');
  });

  it('finishes on big singles under straight out, however many darts it takes', () => {
    expect(checkouts(20, 1, 'straight').map(label)).toEqual(['S20']);
    expect(checkouts(41, 3, 'straight').map(label)[0]).toBe('S20 S20 S1');
  });

  it('offers each set of points once, never the same darts in another order or a harder dart for the same score', () => {
    expect(checkouts(91, 2, 'master').map(label)).toEqual(['T17 D20', 'T19 D17']);
    expect(checkouts(36, 1, 'master').map(label)).toEqual(['T12']);
    expect(checkouts(5, 3, 'double').map(label)).toEqual(['S1 D2', 'S3 D1']);
  });

  it('stays on the treble 20 when the double it leaves is a preferred one', () => {
    expect(checkouts(80, 2, 'double').map(label)[0]).toBe('T20 D10');
    expect(checkouts(136, 3, 'double').map(label)[0]).toBe('T20 T20 D8');
  });

  it('closes on a treble under master out, and on any dart under straight out', () => {
    expect(checkouts(60, 1, 'master').map(label)).toEqual(['T20']);
    expect(checkouts(5, 1, 'straight').map(label)).toEqual(['S5']);
  });

  it('works each finish out once', () => {
    expect(checkouts(81, 2, 'double')).toBe(checkouts(81, 2, 'double'));
    expect(checkouts(40, 5, 'double')).toBe(checkouts(40, 3, 'double'));
  });

  it('finds none where no finish exists, or past what three darts score', () => {
    expect(checkouts(169, 3, 'double')).toEqual([]);
    expect(checkouts(81, 1, 'double')).toEqual([]);
    expect(checkouts(181, 3, 'straight')).toEqual([]);
    expect(checkouts(40, 0, 'double')).toEqual([]);
  });
});

describe('setupShots', () => {
  it('leaves a preferred double from a score the darts left cannot finish', () => {
    expect(setupShots(41, 1, 'double').map(label)).toEqual(['S1', 'S9', 'S17']);
    expect(setupShots(159, 3, 'double').map(label)[0]).toBe('T20 T20 S7');
  });

  it('stays on the treble 20, sets up on no double, and leaves a small double from a small odd score', () => {
    expect([setupShots(76, 1, 'double')[0], setupShots(136, 2, 'double')[0]].map((route) => label(route ?? []))).toEqual(['T20', 'T20 T20']);
    expect(setupShots(72, 1, 'double').map(label)).toEqual(['T16', 'T12', 'T20']);
    expect(setupShots(7, 1, 'double').map(label)).toEqual(['S3', 'S1', 'S5']);
    expect([setupShots(98, 1, 'double')[0], setupShots(158, 2, 'double')[0]].map((route) => label(route ?? []))).toEqual(['T20', 'T20 T20']);
  });

  it('counts leaving the bull as hard as finishing on it', () => {
    expect(setupShots(61, 1, 'double').map(label)).toEqual(['T7', 'T15', 'S25']);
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
