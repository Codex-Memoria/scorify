import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { QUICK_RULES } from '@/domain/game/scoring';

const game = {
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [{ id: 'a', guestName: 'Ana', color: 0 }],
  rounds: [],
  status: 'running',
  startedAt: 1,
};

const withRules = (over: Record<string, unknown>) => decodeGame({ ...game, rulesSnapshot: { ...QUICK_RULES, ...over } });

/** The refusal's message, or null for a record that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

describe('the variants of Belote and Hearts, read back', () => {
  it('keeps the Belote variants', () => {
    const belote = { failedAnnouncements: 'kept', failedBelote: 'defense', roundToTen: true };

    expect(withRules({ calculator: 'belote', belote })).toMatchObject({ ok: true, value: { rulesSnapshot: { belote } } });
  });

  it('keeps the Hearts variant', () => {
    expect(withRules({ calculator: 'hearts', hearts: { moon: 'shooter' } })).toMatchObject({
      ok: true,
      value: { rulesSnapshot: { hearts: { moon: 'shooter' } } },
    });
  });

  it('refuses a Belote or Hearts variant the app does not know', () => {
    expect(refusal(withRules({ belote: { failedBelote: 'nobody' } }))).toBe('rulesSnapshot.belote.failedBelote: not one of holder, defense');
    expect(refusal(withRules({ hearts: { moon: 'nobody' } }))).toBe('rulesSnapshot.hearts.moon: not one of others, shooter');
  });
});
