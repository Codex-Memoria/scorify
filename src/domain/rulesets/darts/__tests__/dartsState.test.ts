import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { Dart, DartsVisit, GameRound } from '@/domain/game/types';
import { dartsGoal } from '@/domain/rulesets/darts/darts';
import { dartsState, isLastVisit, lastVisitPoints, replayDartsRounds } from '@/domain/rulesets/darts/dartsState';
import { bySeat } from '@/test/seats';

const [a, b] = [toParticipantId('a'), toParticipantId('b')];
const ids = [a, b];
const D = (sector: number): Dart => ({ sector, ring: 'double' });
const T = (sector: number): Dart => ({ sector, ring: 'triple' });
const v = (by: string, ...darts: Dart[]): DartsVisit => ({ by: toParticipantId(by), darts });
const GOAL = dartsGoal({ targetScore: 101 });
/** A round scoring 5 for a, rescored from its visit if it has one. */
const round = (index: number, darts?: DartsVisit): GameRound => ({ index, scores: bySeat({ a: 5, b: 0 }), ...(darts ? { darts } : {}) });

describe('dartsState', () => {
  it('refuses a visit by a seat the game lacks', () => {
    expect(() => dartsState(ids, [v('z', T(20))], GOAL)).toThrow('Darts visit by z, not a seat of the game');
  });

  it('names the seat that finishes, and counts nothing after it', () => {
    const state = dartsState(ids, [v('a', T(20)), v('b'), v('a', T(7), D(10)), v('b', T(20))], GOAL);

    expect(state).toMatchObject({ remaining: { a: 0, b: 101 }, winnerId: a });
  });
});

describe('isLastVisit', () => {
  it('is the visit that brings the last seat short of the limit to it, never without a limit', () => {
    expect(isLastVisit(ids, [v('a')], 1)).toBe(true);
    expect(isLastVisit(ids, [], 1)).toBe(false);
    expect(isLastVisit(ids, [v('a'), v('b')], 2)).toBe(false);
    expect(isLastVisit(ids, [v('a'), v('b'), v('a')], 2)).toBe(true);
    expect(isLastVisit(ids, [v('a')], undefined)).toBe(false);
  });
});

describe('lastVisitPoints', () => {
  it('gives each seat what its last visit scored, a bust 0, and none to a seat yet to throw', () => {
    const first = replayDartsRounds(ids, [round(1, v('a', T(20)))], GOAL);
    const busted = replayDartsRounds(ids, [round(1, v('a', T(20))), round(2, v('b', T(19))), round(3, v('a', T(20))), round(4)], GOAL);

    expect(lastVisitPoints(first)).toEqual(new Map([[a, 60]]));
    expect(lastVisitPoints(busted)).toEqual(
      new Map([
        [a, 0],
        [b, 57],
      ])
    );
  });
});
