import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { QUICK_RULES, totals } from '@/domain/game/scoring';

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

/** The refusal's message, or null for a record that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

describe('the rule that floors totals at 0, read back', () => {
  it('reads it from a stored game', () => {
    expect(withRules({ floorAtZero: true })).toMatchObject({ ok: true, value: { rulesSnapshot: { floorAtZero: true } } });
  });

  it('reads a game stored without it, whose totals stay as they were', () => {
    const decoded = withRules({});

    expect(decoded.ok && decoded.value.rulesSnapshot.floorAtZero).toBeFalsy();
    expect(decoded.ok && totals(decoded.value)).toMatchObject({ a: -200 });
  });

  it('floors the totals of a game stored with it', () => {
    const decoded = withRules({ floorAtZero: true });

    expect(decoded.ok && totals(decoded.value)).toMatchObject({ a: 0 });
  });

  it('refuses a value that is not true or false', () => {
    expect(refusal(withRules({ floorAtZero: 'yes' }))).toBe('rulesSnapshot.floorAtZero: not true or false');
  });

  it('reads it from a saved game', () => {
    const template = { id: 't1', name: 'Mille Sabords', createdAt: 0, ...QUICK_RULES, floorAtZero: true };

    expect(decodeTemplate(template)).toMatchObject({ ok: true, value: { floorAtZero: true } });
  });
});
