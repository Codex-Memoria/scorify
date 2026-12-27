import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { DEFAULT_RULES } from '@/domain/game/scoring';

const stray = { onTarget: 'immediate', floorAtZero: true, maxRounds: 3, belote: { roundToTen: true }, darts: { exit: 'master' } };

const game = {
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: { ...DEFAULT_RULES, allowNegative: true, targetScore: 100 },
  participants: [
    { id: 'a', guestName: 'Ana', color: 0 },
    { id: 'b', guestName: 'Ben', color: 1 },
  ],
  rounds: [],
  status: 'running',
  startedAt: 1,
};

const withRules = (over: Record<string, unknown>) => decodeGame({ ...game, rulesSnapshot: { ...game.rulesSnapshot, ...over } });

describe('rules stored with a field their calculator never reads', () => {
  it('read without it, the game still opening', () => {
    const decoded = withRules({ ...stray, calculator: 'skyjo' });

    expect(decoded).toEqual({ ok: true, value: { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'skyjo', maxRounds: 3 } } });
  });

  it('read without a target end, a game counted in wins', () => {
    const decoded = withRules({ calculator: 'wins', onTarget: 'oneMoreRound' });

    expect(decoded).toEqual({ ok: true, value: { ...game, rulesSnapshot: { ...game.rulesSnapshot, calculator: 'wins' } } });
  });

  it('read without a round limit, a darts game', () => {
    expect(withRules({ calculator: 'darts', maxRounds: 3, darts: { exit: 'master' } })).toMatchObject({
      ok: true,
      value: { rulesSnapshot: { calculator: 'darts', darts: { exit: 'master' } } },
    });
    expect(withRules({ calculator: 'darts', maxRounds: 3 })).toMatchObject({
      ok: true,
      value: { rulesSnapshot: expect.not.objectContaining({ maxRounds: 3 }) },
    });
  });

  it('read without a target end that has no target', () => {
    const decoded = decodeGame({ ...game, rulesSnapshot: { ...DEFAULT_RULES, onTarget: 'oneMoreRound' } });

    expect(decoded).toEqual({ ok: true, value: { ...game, rulesSnapshot: DEFAULT_RULES } });
  });

  it('read from a saved game too', () => {
    const template = {
      ...DEFAULT_RULES,
      id: 't1',
      name: 'Skyjo',
      createdAt: 0,
      calculator: 'skyjo',
      targetScore: 100,
      onTarget: 'immediate',
      floorAtZero: true,
    };

    expect(decodeTemplate(template)).toEqual({
      ok: true,
      value: { ...DEFAULT_RULES, id: 't1', name: 'Skyjo', createdAt: 0, calculator: 'skyjo', targetScore: 100 },
    });
  });

  it('are still refused for a value the app does not know', () => {
    expect(withRules({ calculator: 'skyjo', onTarget: 'sudden' }).ok).toBe(false);
  });

  it('leave the teams and the dealer of a game counted in wins', () => {
    const decoded = withRules({ calculator: 'wins', teamPlay: true, teamCount: 2, rotatingDealer: true });

    expect(decoded).toMatchObject({ ok: true, value: { rulesSnapshot: { teamPlay: true, teamCount: 2, rotatingDealer: true } } });
  });
});
