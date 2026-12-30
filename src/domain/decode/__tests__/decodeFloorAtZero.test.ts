import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { QUICK_RULES } from '@/domain/game/scoring';

const game = {
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: 'a', guestName: 'Ana', color: 0 },
    { id: 'b', guestName: 'Ben', color: 1 },
  ],
  rounds: [
    { index: 1, scores: { a: 300, b: 0 } },
    { index: 2, scores: { a: -500, b: 0 } },
  ],
  status: 'running',
  startedAt: 1,
};

const withRules = (over: Record<string, unknown>) => decodeGame({ ...game, rulesSnapshot: { ...game.rulesSnapshot, ...over } });

describe('the rule that floors totals at 0, read back', () => {
  it('reads it from a stored game', () => {
    expect(withRules({ floorAtZero: true })).toMatchObject({ ok: true, value: { rulesSnapshot: { floorAtZero: true } } });
  });
});
