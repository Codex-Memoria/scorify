import { describe, expect, it } from '@jest/globals';
import { decodeQuickRules } from '@/domain/decode/decodeRules';
import { QUICK_RULES } from '@/domain/game/scoring';

describe('decodeQuickRules', () => {
  it('reads back the rules quick games start from', () => {
    const rules = { ...QUICK_RULES, targetScore: 500 };

    expect(decodeQuickRules(JSON.stringify(rules))).toEqual({ ok: true, value: rules });
  });

  it('refuses rules without a win condition, naming the field', () => {
    const { winCondition: _winCondition, ...rules } = QUICK_RULES;

    expect(decodeQuickRules(JSON.stringify(rules))).toEqual({
      ok: false,
      error: expect.objectContaining({ message: 'winCondition: not one of highest, lowest' }),
    });
  });
});
