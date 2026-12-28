import { describe, expect, it } from '@jest/globals';
import { approachAlert, checkEnd, previewEnd } from '@/domain/game/endConditions';
import type { RunningGame } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';
import { bySeat } from '@/test/seats';

describe('checkEnd', () => {
  it('ends a darts game on a finish at exactly 0, from 501 when the game sets no target', () => {
    const T = (sector: number) => ({ sector, ring: 'triple' as const });
    const visits = [
      [T(20), T(20), T(20)],
      [T(20), T(20), T(20)],
      [T(20), T(19), { sector: 12, ring: 'double' as const }],
    ];
    const rounds = visits.map((darts, i) => ({ index: i + 1, scores: {}, darts: { by: toParticipantId('a'), darts } }));

    const darts = aGame({ rules: { calculator: 'darts' } });

    expect(checkEnd({ ...darts, rounds: rounds.slice(0, 2) }).ended).toBe(false);
    expect(checkEnd({ ...darts, rounds })).toEqual({ ended: true, reason: 'target', reachedBy: ['a'] });
  });

  it('ends a darts game once every seat has thrown its visits, before then the limit not counting', () => {
    const visit = (by: string, index: number) => ({ index, scores: {}, darts: { by: toParticipantId(by), darts: [] } });
    const rounds = ['a', 'b', 'c', 'a', 'b'].map(visit);
    const limited = (played: RunningGame['rounds']) => ({ ...aGame({ rules: { calculator: 'darts', darts: { visits: 2 } } }), rounds: played });

    expect(checkEnd(limited(rounds)).ended).toBe(false);
    expect(checkEnd(limited([...rounds, visit('c', 6)]))).toEqual({ ended: true, reason: 'maxRounds', reachedBy: [] });
  });

  it('leaves a darts game going at its round limit, which would count single visits', () => {
    const visit = (by: string, index: number) => ({ index, scores: {}, darts: { by: toParticipantId(by), darts: [] } });

    const game = { ...aGame({ rules: { calculator: 'darts', maxRounds: 3 } }), rounds: ['a', 'b', 'c', 'a'].map(visit) };

    expect(checkEnd(game).ended).toBe(false);
  });

  it('never ends a quick game', () => {
    expect(checkEnd(aGame({ rounds: [{ a: 99999, b: 0, c: 0 }] })).ended).toBe(false);
  });

  it('ends when a total reaches the target', () => {
    const res = checkEnd(aGame({ rounds: [{ a: 3000, b: 0, c: 0 }], rules: { targetScore: 3000 } }));
    expect(res).toEqual({ ended: true, reason: 'target', reachedBy: ['a'] });
  });

  it('ends when a total passes the target', () => {
    expect(checkEnd(aGame({ rounds: [{ a: 3100, b: 0, c: 0 }], rules: { targetScore: 3000 } })).ended).toBe(true);
  });

  it('does not end below the target', () => {
    expect(checkEnd(aGame({ rounds: [{ a: 2999, b: 0, c: 0 }], rules: { targetScore: 3000 } })).ended).toBe(false);
  });

  it('ends with the first round when the game is scored at the end', () => {
    expect(checkEnd(aGame({ rules: { finalScoring: true } })).ended).toBe(false);
    expect(checkEnd(aGame({ rounds: [{ a: 70, b: 55, c: 40 }], rules: { finalScoring: true } }))).toMatchObject({ ended: true, reason: 'final' });
  });

  it('ends a game counted point by point at its target only, each round being a point', () => {
    const race = { calculator: 'perPoint', targetScore: 3 } as const;

    expect(checkEnd(aGame({ rules: race })).ended).toBe(false);
    expect(
      checkEnd(
        aGame({
          rounds: [
            { a: 1, b: 0, c: 0 },
            { a: 0, b: 1, c: 0 },
            { a: 1, b: 0, c: 0 },
          ],
          rules: race,
        })
      ).ended
    ).toBe(false);
    expect(
      checkEnd(
        aGame({
          rounds: [
            { a: 1, b: 0, c: 0 },
            { a: 0, b: 1, c: 0 },
            { a: 1, b: 0, c: 0 },
            { a: 1, b: 0, c: 0 },
          ],
          rules: race,
        })
      )
    ).toMatchObject({ ended: true, reason: 'target', reachedBy: ['a'] });
  });

  it('ends with the first round when the seats are placed in finish order', () => {
    expect(checkEnd(aGame({ rules: { calculator: 'finishOrder' } })).ended).toBe(false);
    expect(checkEnd(aGame({ rounds: [{ a: 2, b: 1, c: 0 }], rules: { calculator: 'finishOrder' } }))).toMatchObject({
      ended: true,
      reason: 'finishOrder',
    });
  });

  it('tells before validation that a finish order will end the game', () => {
    const g = aGame({ rules: { calculator: 'finishOrder' } });

    expect(previewEnd(g, bySeat({ a: 2, b: 1, c: 0 }))).toMatchObject({ ended: true, reason: 'finishOrder' });
  });

  it('ends after maxRounds', () => {
    const g = aGame({
      rounds: [
        { a: 1, b: 1, c: 1 },
        { a: 1, b: 1, c: 1 },
      ],
      rules: { maxRounds: 2 },
    });
    expect(checkEnd(g)).toMatchObject({ ended: true, reason: 'maxRounds' });
    expect(checkEnd(aGame({ rounds: [{ a: 1, b: 1, c: 1 }], rules: { maxRounds: 2 } })).ended).toBe(false);
  });

  it('applies the target to lowest-wins games too (Skyjo)', () => {
    const g = aGame({ rounds: [{ a: 60, b: 101, c: 20 }], rules: { winCondition: 'lowest', targetScore: 100 } });
    expect(checkEnd(g)).toMatchObject({ ended: true, reachedBy: ['b'] });
  });
});

describe('previewEnd', () => {
  it('tells before validation that the round will end the game', () => {
    const g = aGame({ rounds: [{ a: 2400, b: 1900, c: 700 }], rules: { targetScore: 3000 } });
    expect(previewEnd(g, bySeat({ a: 700, b: 500, c: 300 }))).toMatchObject({ ended: true, reachedBy: ['a'] });
    expect(previewEnd(g, bySeat({ a: 100, b: 100, c: 100 })).ended).toBe(false);
    // The game itself is not modified.
    expect(g.rounds).toHaveLength(1);
  });
});

describe('approachAlert', () => {
  const rules = { targetScore: 3000 };

  it('reports the closest player within 20 % of the target', () => {
    const g = aGame({ rounds: [{ a: 2400, b: 2500, c: 0 }], rules });
    expect(approachAlert(g)).toEqual({ participantId: 'b', remaining: 500 });
  });

  it('warns at exactly 20 % of the target', () => {
    const g = aGame({ rounds: [{ a: 2400, b: 0, c: 0 }], rules });

    expect(approachAlert(g)).toEqual({ participantId: 'a', remaining: 600 });
  });

  it('does not warn about a seat that already reached the target', () => {
    const g = aGame({ rounds: [{ a: 3000, b: 2900, c: 0 }], rules });

    expect(approachAlert(g)).toEqual({ participantId: 'b', remaining: 100 });
  });

  it('stays quiet when the only seat close to the target has reached it', () => {
    const g = aGame({ rounds: [{ a: 3000, b: 0, c: 0 }], rules });

    expect(approachAlert(g)).toBeNull();
  });

  it('keeps the first of two seats equally close', () => {
    const g = aGame({ rounds: [{ a: 2500, b: 2500, c: 0 }], rules });

    expect(approachAlert(g)).toEqual({ participantId: 'a', remaining: 500 });
  });

  it('follows floored totals', () => {
    const g = aGame({
      rounds: [
        { a: 2500, b: 2500, c: 0 },
        { a: -9000, b: 0, c: 0 },
      ],
      rules: { ...rules, floorAtZero: true },
    });

    expect(approachAlert(g)).toEqual({ participantId: 'b', remaining: 500 });
  });

  it('stays quiet far from the target', () => {
    expect(approachAlert(aGame({ rounds: [{ a: 1000, b: 0, c: 0 }], rules }))).toBeNull();
  });

  it('stays quiet without a target', () => {
    expect(approachAlert(aGame({ rounds: [{ a: 1000, b: 0, c: 0 }] }))).toBeNull();
  });
});
