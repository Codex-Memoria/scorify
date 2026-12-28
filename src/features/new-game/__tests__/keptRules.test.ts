import { describe, expect, it } from '@jest/globals';
import { withCounting, withPressWorth } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import { keptRulesOf } from '@/features/new-game/utils/keptRules';

describe('the rules kept for the next games', () => {
  it('hold the target of a saved point race with what a press is worth', () => {
    const defaults = withCounting(QUICK_RULES, 'perPoint');

    expect(keptRulesOf({ defaults, expansions: [], isQuick: false }, withPressWorth(defaults, 10))).toMatchObject({
      scoreStep: 10,
      targetScore: 100,
    });
  });
});
