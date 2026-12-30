import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { pingPongState, setsToWin, withPoint } from '@/domain/rulesets/match/match';

const [a, b] = [toParticipantId('a'), toParticipantId('b')];
const ids = [a, b] as const;
const run = (pattern: string) => pattern.split('').map(toParticipantId);

describe('ping-pong', () => {
  const bestOf = (sets: number) => ({ ids, firstServerId: a, bestOf: sets });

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

  it('takes more than half the sets to win a match', () => {
    expect([3, 5, 7].map(setsToWin)).toEqual([2, 3, 4]);
  });
});

describe('a point added to a ping-pong match', () => {
  it('is left out once the match is won', () => {
    const won = { points: run('a'.repeat(11)), length: 1, firstServerId: b };

    expect(withPoint(won, b, ids)).toBe(won);
  });
});
