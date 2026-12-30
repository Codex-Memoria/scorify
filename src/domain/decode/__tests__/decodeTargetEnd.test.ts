import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { QUICK_RULES } from '@/domain/game/scoring';

const game = {
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: { ...QUICK_RULES, targetScore: 6000 },
  participants: [
    { id: 'a', guestName: 'Ana', color: 0 },
    { id: 'b', guestName: 'Ben', color: 1 },
  ],
  rounds: [],
  status: 'running',
  startedAt: 1,
};

const withRules = (over: Record<string, unknown>) => decodeGame({ ...game, rulesSnapshot: { ...game.rulesSnapshot, ...over } });

describe('what reaching the target does, read back', () => {
  it.each(['immediate', 'finishRound', 'oneMoreRound'] as const)('reads %s from a stored game', (onTarget) => {
    expect(withRules({ onTarget })).toMatchObject({ ok: true, value: { rulesSnapshot: { onTarget } } });
  });
});
