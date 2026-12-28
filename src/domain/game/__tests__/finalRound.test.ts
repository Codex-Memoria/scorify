import { describe, expect, it } from '@jest/globals';
import { applicableRules } from '@/domain/game/applicableRules';
import { checkEnd, previewEnd } from '@/domain/game/endConditions';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules, RunningGame, TargetEnd } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { canChooseTargetEnd, targetEndOf } from '@/domain/game/targetEnd';
import { bySeat } from '@/test/seats';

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
  it('gives the seats before the last to play a last turn when it reaches the target', () => {
    const end = checkEnd(makeGame([{ a: 1000, b: 2000, c: 6000 }]));

    expect(end).toMatchObject({ ended: false, reachedBy: ids('c'), finalRound: { by: 'c', players: ids('a', 'b') } });
    expect(end.inFinalRound).toBeUndefined();
  });

  it('leaves the seats after the one who reached the target out of the last turn: they played theirs in that round', () => {
    expect(checkEnd(makeGame([{ a: 100, b: 6100, c: 500 }]))).toMatchObject({ ended: false, finalRound: { by: 'b', players: ids('a') } });
  });

  it('names the first seat to reach the target in playing order when several do in one round', () => {
    expect(checkEnd(makeGame([{ a: 100, b: 6100, c: 6500 }]))).toMatchObject({ finalRound: { by: 'b', players: ids('a') } });
  });

  it('ends with the round when the first to play reaches the target, the others having played their last turn after it', () => {
    expect(checkEnd(makeGame([{ a: 6000, b: 100, c: 100 }]))).toEqual({ ended: true, reason: 'target', reachedBy: ids('a') });
  });

  it('ends after the last turn while a total is still at the target', () => {
    const end = checkEnd(
      makeGame([
        { a: 1000, b: 2000, c: 6000 },
        { a: 6500, b: 500, c: 0 },
      ])
    );

    expect(end).toMatchObject({ ended: true, reason: 'target', reachedBy: ids('a', 'c'), inFinalRound: true });
    expect(end).not.toHaveProperty('finalRound');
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

  it('gives no new last turn to the seat that reaches the target again, even the last one to play', () => {
    const end = checkEnd(
      makeGame([
        { a: 1000, b: 2000, c: 6000 },
        { a: 500, b: 500, c: -1000 },
        { a: 0, b: 0, c: 1000 },
      ])
    );

    expect(end.ended).toBe(true);
    expect(end).not.toHaveProperty('finalRound');
  });

  it('gives the last turn to the round that first reaches the target, not to an earlier one that fell short', () => {
    const corrected = checkEnd(
      makeGame([
        { a: 1000, b: 2000, c: 5900 },
        { a: 100, b: 100, c: 100 },
      ])
    );

    expect(corrected).toMatchObject({ ended: false, finalRound: { by: 'c', players: ids('a', 'b') } });
  });

  it('follows the floored totals: a round that took a seat below zero does not count against the next one that reaches the target', () => {
    const rounds = [{ c: -1000 }, { c: 6500 }];

    expect(checkEnd(makeGame(rounds))).toMatchObject({ ended: false, reachedBy: [] });
    expect(checkEnd(makeGame(rounds, { ...MILLE, floorAtZero: true }))).toMatchObject({ ended: false, reachedBy: ids('c'), finalRound: { by: 'c' } });
  });

  it('keeps the round limit, which ends the game in the last turn', () => {
    const end = checkEnd(
      makeGame(
        [
          { a: 1000, b: 2000, c: 6000 },
          { a: 500, b: 500, c: -1000 },
        ],
        { ...MILLE, maxRounds: 2 }
      )
    );

    expect(end).toMatchObject({ ended: true, reason: 'maxRounds' });
  });

  it('tells from a round not yet saved that it brings a last turn, and that the next is it', () => {
    const game = makeGame([{ a: 1000, b: 2000, c: 5000 }]);
    const reaching = previewEnd(game, bySeat({ a: 0, b: 0, c: 1000 }));

    expect(reaching).toMatchObject({ ended: false, finalRound: { by: 'c', players: ids('a', 'b') } });
    expect(previewEnd(makeGame([{ a: 0, b: 0, c: 6000 }]), bySeat({ a: 100, b: 0, c: 0 }))).toMatchObject({ ended: true, inFinalRound: true });
  });
});

describe('checkEnd, the other ends on the target', () => {
  const rounds = [{ a: 1000, b: 2000, c: 6000 }];

  it.each<[string, Partial<Rules>]>([
    ['finishRound', { targetScore: 6000, onTarget: 'finishRound' }],
    ['no choice', { targetScore: 6000 }],
  ])('ends in the round that reaches the target with %s, the others having played it', (_name, rules) => {
    expect(checkEnd(makeGame(rounds, rules))).toEqual({ ended: true, reason: 'target', reachedBy: ids('c') });
  });

  it('ends on floored totals when the target is reached after a round that took a seat below zero', () => {
    const fell = [{ a: -500 }, { a: 1000 }];

    expect(checkEnd(makeGame(fell, { targetScore: 1000 })).ended).toBe(false);
    expect(checkEnd(makeGame(fell, { targetScore: 1000, floorAtZero: true }))).toMatchObject({ ended: true, reason: 'target', reachedBy: ids('a') });
  });

  it('ends in the round that reaches the target with immediate, saying the game stopped on the spot', () => {
    expect(checkEnd(makeGame(rounds, { targetScore: 6000, onTarget: 'immediate' }))).toEqual({
      ended: true,
      reason: 'target',
      reachedBy: ids('c'),
      immediate: true,
    });
  });

  it.each<TargetEnd>(['immediate', 'finishRound', 'oneMoreRound'])('ignores %s without a target', (onTarget) => {
    expect(checkEnd(makeGame([{ a: 99999, b: 0, c: 0 }], { onTarget })).ended).toBe(false);
  });

  it('ignores a last turn for a game whose calculator ends it, which holds none', () => {
    const rules = applicableRules({ ...QUICK_RULES, ...MILLE, calculator: 'skyjo' });

    expect(checkEnd(makeGame(rounds, rules)).ended).toBe(true);
  });
});

describe('targetEndOf', () => {
  it('reads the chosen end, finishRound when none is chosen', () => {
    expect(targetEndOf({ onTarget: 'oneMoreRound' })).toBe('oneMoreRound');
    expect(targetEndOf({ onTarget: 'immediate' })).toBe('immediate');
    expect(targetEndOf({})).toBe('finishRound');
  });

  it('offers the choice to a free-entry game with a target only', () => {
    expect(canChooseTargetEnd({ targetScore: 6000 })).toBe(true);
    expect(canChooseTargetEnd({})).toBe(false);
    expect(canChooseTargetEnd({ targetScore: 6000, calculator: 'molkky' })).toBe(false);
  });
});
