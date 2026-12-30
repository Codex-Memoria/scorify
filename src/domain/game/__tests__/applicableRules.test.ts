import { describe, expect, it } from '@jest/globals';
import { applicableRules } from '@/domain/game/applicableRules';
import { DEFAULT_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';

describe('applicableRules', () => {
  it('drops a target end that has no target', () => {
    const rules: Rules = { ...DEFAULT_RULES, onTarget: 'oneMoreRound' };

    expect(applicableRules(rules)).toEqual(DEFAULT_RULES);
  });
});
