import { describe, expect, it } from '@jest/globals';
import { checkEnd } from '@/domain/game/endConditions';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules, RunningGame } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';

/** Mille Sabords: 6 000 to reach, then the players before the one who reached it play a last turn. */
const MILLE: Partial<Rules> = { targetScore: 6000, onTarget: 'oneMoreRound' };

/** Three seats in playing order: a, b, c. */
function makeGame(rounds: Record<string, number>[], over: Partial<Rules> = MILLE): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, ...over },
    participants: [
      { id: toParticipantId('a'), playerId: toPlayerId('pa'), color: 0 },
      { id: toParticipantId('b'), playerId: toPlayerId('pb'), color: 1 },
      { id: toParticipantId('c'), guestName: 'Max', color: 2 },
    ],
    rounds: rounds.map((scores, i) => ({ index: i + 1, scores })),
    status: 'running',
    startedAt: 0,
  };
}

const ids = (...seats: string[]) => seats.map(toParticipantId);

describe('checkEnd, one more round', () => {
  it('ends with the round when the first to play reaches the target, the others having played their last turn after it', () => {
    expect(checkEnd(makeGame([{ a: 6000, b: 100, c: 100 }]))).toEqual({ ended: true, reason: 'target', reachedBy: ids('a') });
  });

  it('goes on after the last turn when nobody is at the target, then ends with the next round that brings a total there', () => {
    const afterLastTurn = [
      { a: 1000, b: 2000, c: 6000 },
      { a: 500, b: 500, c: -1000 },
    ];
    const resumed = checkEnd(makeGame(afterLastTurn));

    expect(resumed).toMatchObject({ ended: false, reachedBy: [], inFinalRound: true });
    expect(resumed).not.toHaveProperty('finalRound');
    expect(checkEnd(makeGame([...afterLastTurn, { a: 100, b: 100, c: 100 }])).ended).toBe(false);
    expect(checkEnd(makeGame([...afterLastTurn, { a: 100, b: 100, c: 1000 }]))).toEqual({
      ended: true,
      reason: 'target',
      reachedBy: ids('c'),
      immediate: true,
    });
  });
});

describe('checkEnd, the other ends on the target', () => {
  const rounds = [{ a: 1000, b: 2000, c: 6000 }];

  it('ends in the round that reaches the target with immediate, saying the game stopped on the spot', () => {
    expect(checkEnd(makeGame(rounds, { targetScore: 6000, onTarget: 'immediate' }))).toEqual({
      ended: true,
      reason: 'target',
      reachedBy: ids('c'),
      immediate: true,
    });
  });
});
