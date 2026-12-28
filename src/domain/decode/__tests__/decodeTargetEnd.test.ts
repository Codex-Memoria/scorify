import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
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

/** The refusal's message, or null for a record that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

describe('what reaching the target does, read back', () => {
  it.each(['immediate', 'finishRound', 'oneMoreRound'] as const)('reads %s from a stored game', (onTarget) => {
    expect(withRules({ onTarget })).toMatchObject({ ok: true, value: { rulesSnapshot: { onTarget } } });
  });

  it('reads a game stored without it, leaving the rule unset', () => {
    const decoded = withRules({});

    expect(decoded).toMatchObject({ ok: true, value: { rulesSnapshot: expect.not.objectContaining({ onTarget: expect.anything() }) } });
  });

  it('refuses a value the app does not know', () => {
    expect(refusal(withRules({ onTarget: 'sudden' }))).toBe('rulesSnapshot.onTarget: not one of immediate, finishRound, oneMoreRound');
  });

  it('reads it from a saved game', () => {
    const template = { id: 't1', name: 'Mille Sabords', createdAt: 0, ...QUICK_RULES, targetScore: 6000, onTarget: 'oneMoreRound' };

    expect(decodeTemplate(template)).toMatchObject({ ok: true, value: { onTarget: 'oneMoreRound' } });
  });
});
