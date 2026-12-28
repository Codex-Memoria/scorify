import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import {
  BABYFOOT_LENGTHS,
  leaderOf,
  matchScoresOf,
  PING_PONG_LENGTHS,
  pingPongLeaderOf,
  pingPongState,
  setsPlayedOf,
  setsToWin,
  setsWon,
  withPoint,
} from '@/domain/rulesets/match/match';

const [a, b] = [toParticipantId('a'), toParticipantId('b')];
const ids = [a, b] as const;
const run = (pattern: string) => pattern.split('').map(toParticipantId);

describe('ping-pong', () => {
  const bestOf = (sets: number) => ({ ids, firstServerId: a, bestOf: sets });

  it('wins a set at 11 with two points ahead, not at 11–10', () => {
    const toDeuce = run('ab'.repeat(10)) // 10–10
      .concat([a]);
    expect(pingPongState(toDeuce, bestOf(5)).sets).toEqual([]);
    expect(pingPongState([...toDeuce, a], bestOf(5)).sets).toEqual([{ a: 12, b: 10 }]);
  });

  it('serves two points each, then one each from 10–10, and swaps the first server every set', () => {
    expect(pingPongState([], bestOf(5)).serverId).toBe('a');
    expect(pingPongState(run('ab'), bestOf(5)).serverId).toBe('b');
    expect(pingPongState(run('abab'), bestOf(5)).serverId).toBe('a');
    const deuce = run('ab'.repeat(10));
    expect(pingPongState(deuce, bestOf(5)).serverId).toBe('a');
    expect(pingPongState([...deuce, b], bestOf(5)).serverId).toBe('b');
    const firstSet = run('a'.repeat(11));
    expect(pingPongState(firstSet, bestOf(5)).serverId).toBe('b');
  });

  it('ends the match once a player wins more than half the sets', () => {
    const set = (p: string) => run(p.repeat(11));
    const points = [...set('a'), ...set('b'), ...set('a'), ...set('a')];
    const state = pingPongState(points, bestOf(5));
    expect(state.winnerId).toBe('a');
    expect([setsWon(state.sets, ids, a), setsWon(state.sets, ids, b)]).toEqual([3, 1]);
    expect(pingPongState(points.slice(0, 33), bestOf(3)).winnerId).toBe('a');
  });

  it('takes more than half the sets to win a match', () => {
    expect([3, 5, 7].map(setsToWin)).toEqual([2, 3, 4]);
  });
});

describe('a match stopped before its end', () => {
  const set = (p: string) => run(p.repeat(11));
  const state = (points: readonly ReturnType<typeof toParticipantId>[]) => pingPongState(points, { ids, firstServerId: a, bestOf: 5 });

  it('has the side with the most points ahead, none when they are level', () => {
    expect(leaderOf({ [a]: 7, [b]: 5 }, ids)).toBe('a');
    expect(leaderOf({ [a]: 4, [b]: 5 }, ids)).toBe('b');
    expect(leaderOf({ [a]: 5, [b]: 5 }, ids)).toBeUndefined();
  });

  it('scores a win 1 to 0, and a draw 0 to 0', () => {
    expect(matchScoresOf([a, b], b)).toEqual({ a: 0, b: 1 });
    expect(matchScoresOf([a, b], undefined)).toEqual({ a: 0, b: 0 });
  });

  it('puts first the side with more sets at ping-pong, even when the other leads the set in progress', () => {
    expect(pingPongLeaderOf(state([...set('a'), ...run('bbb')]), ids)).toBe('a');
  });

  it('falls back on the set in progress at ping-pong when the sets are level, and is a draw when it is level too', () => {
    expect(pingPongLeaderOf(state([...set('a'), ...set('b'), ...run('abb')]), ids)).toBe('b');
    expect(pingPongLeaderOf(state([...set('a'), ...set('b'), ...run('ab')]), ids)).toBeUndefined();
  });

  it('keeps the set in progress among the sets played only once a point is in it', () => {
    expect(setsPlayedOf(state([...set('a'), ...run('abb')]), ids)).toEqual([
      { a: 11, b: 0 },
      { a: 1, b: 2 },
    ]);
    expect(setsPlayedOf(state(set('a')), ids)).toEqual([{ a: 11, b: 0 }]);
  });
});

describe('match lengths', () => {
  it('start each sheet on one of the lengths it offers', () => {
    expect([PING_PONG_LENGTHS, BABYFOOT_LENGTHS].every(({ choices, preset }) => choices.includes(preset))).toBe(true);
  });
});

describe('a point added to a ping-pong match', () => {
  it('follows the others and settles who served first', () => {
    expect(withPoint({ points: run('a'), length: 1 }, b, ids)).toEqual({ points: run('ab'), length: 1, firstServerId: a });
  });

  it('is left out once the match is won', () => {
    const won = { points: run('a'.repeat(11)), length: 1, firstServerId: b };

    expect(withPoint(won, b, ids)).toBe(won);
  });
});
