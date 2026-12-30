import { describe, expect, it } from '@jest/globals';
import { approachAlert, checkEnd } from '@/domain/game/endConditions';
import type { RunningGame } from '@/domain/game/types';
import { toParticipantId } from '@/domain/game/ids';
import { aGame } from '@/test/aGame';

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

  it('ends with the first round when the game is scored at the end', () => {
    expect(checkEnd(aGame({ rules: { finalScoring: true } })).ended).toBe(false);
    expect(checkEnd(aGame({ rounds: [{ a: 70, b: 55, c: 40 }], rules: { finalScoring: true } }))).toMatchObject({ ended: true, reason: 'final' });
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
});

describe('approachAlert', () => {
  const rules = { targetScore: 3000 };

  it('warns at exactly 20 % of the target', () => {
    const g = aGame({ rounds: [{ a: 2400, b: 0, c: 0 }], rules });

    expect(approachAlert(g)).toEqual({ participantId: 'a', remaining: 600 });
  });

  it('stays quiet when the only seat close to the target has reached it', () => {
    const g = aGame({ rounds: [{ a: 3000, b: 0, c: 0 }], rules });

    expect(approachAlert(g)).toBeNull();
  });

  it('keeps the first of two seats equally close', () => {
    const g = aGame({ rounds: [{ a: 2500, b: 2500, c: 0 }], rules });

    expect(approachAlert(g)).toEqual({ participantId: 'a', remaining: 500 });
  });
});
