import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { firstRoundStatus } from '@/features/home/utils/firstRoundStatus';
import fr from '@/i18n/fr';

describe('firstRoundStatus', () => {
  it('says a finish order is still to enter, not that a round is to play', () => {
    expect(firstRoundStatus(fr, { rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder' } })).toBe(fr.common.noOrder);
  });
});
