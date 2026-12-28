import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { Dart, DartsVisit, GameRound } from '@/domain/game/types';
import { dartsGoal } from '@/domain/rulesets/darts/darts';
import { dartsState, dartsVisits, isLastVisit, lastVisitPoints, replayDartsRounds, visitsEach } from '@/domain/rulesets/darts/dartsState';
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
  it('starts every seat at the target, the first seat throwing', () => {
    expect(dartsState(ids, [], GOAL)).toEqual({ remaining: { a: 101, b: 101 }, turnId: a });
  });

  it('takes each visit off its seat and passes the darts on in playing order', () => {
    expect(dartsState(ids, [v('a', T(20)), v('b', T(19))], GOAL)).toEqual({ remaining: { a: 41, b: 44 }, turnId: a });
  });

  it('gives the darts to the first seat with the fewest visits, once a visit is taken out or the order changes', () => {
    const c = toParticipantId('c');
    expect(dartsState([a, b, c], [v('a'), v('c')], GOAL).turnId).toBe(b);
    expect(dartsState([b, a], [v('a'), v('b')], GOAL).turnId).toBe(b);
  });

  it('leaves a busted visit’s seat where it was', () => {
    expect(dartsState(ids, [v('a', T(20)), v('b'), v('a', T(20))], GOAL).remaining[a]).toBe(41);
  });

  it('refuses a visit by a seat the game lacks', () => {
    expect(() => dartsState(ids, [v('z', T(20))], GOAL)).toThrow('Darts visit by z, not a seat of the game');
  });

  it('names the seat that finishes, and counts nothing after it', () => {
    const state = dartsState(ids, [v('a', T(20)), v('b'), v('a', T(7), D(10)), v('b', T(20))], GOAL);

    expect(state).toMatchObject({ remaining: { a: 0, b: 101 }, winnerId: a });
  });
});

describe('dartsVisits', () => {
  it('reads the visits in the order thrown, leaving out a round entered without one', () => {
    expect(dartsVisits([round(1, v('a')), round(2), round(3, v('b'))])).toEqual([v('a'), v('b')]);
  });
});

describe('visitsEach', () => {
  it('counts the visits every seat has thrown, whatever the order they came in', () => {
    expect(visitsEach(ids, [])).toBe(0);
    expect(visitsEach(ids, [v('a'), v('a')])).toBe(0);
    expect(visitsEach(ids, [v('a'), v('b'), v('a')])).toBe(1);
    expect(visitsEach(ids, [v('a'), v('a'), v('b'), v('b')])).toBe(2);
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

describe('replayDartsRounds', () => {
  it('scores each visit from what the visits before it left, so a deleted visit changes what busts', () => {
    const twice = replayDartsRounds(ids, [round(1, v('a', T(20))), round(2, v('a', T(20)))], GOAL);
    const once = replayDartsRounds(ids, [round(1, v('a', T(20)))], GOAL);

    expect(twice.map((r) => r.scores[a])).toEqual([60, 0]);
    expect(once.map((r) => r.scores[a])).toEqual([60]);
  });

  it('keeps the scores of a round without a visit', () => {
    expect(replayDartsRounds(ids, [round(1)], GOAL)[0]?.scores).toEqual({ a: 5, b: 0 });
  });
});
