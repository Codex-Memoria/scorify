import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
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

  it('are still refused for a value the app does not know', () => {
    expect(withRules({ calculator: 'skyjo', onTarget: 'sudden' }).ok).toBe(false);
  });
});
