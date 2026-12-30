import { describe, expect, it } from '@jest/globals';
import { decodeQuickRules } from '@/domain/decode/decodeRules';
import { QUICK_RULES } from '@/domain/game/scoring';

describe('decodeQuickRules', () => {
  it('reads back the rules quick games start from', () => {
    const rules = { ...QUICK_RULES, targetScore: 500 };

    expect(decodeQuickRules(JSON.stringify(rules))).toEqual({ ok: true, value: rules });
  });
});
