import { describe, expect, it } from '@jest/globals';
import { withCounting, withPressWorth } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import { ruleChips, winLabel } from '@/features/library/utils/ruleChips';
import en from '@/i18n/en';
import fr from '@/i18n/fr';

describe('rule chips', () => {
  it('lists a chip per rule that differs from the usual, then the player range', () => {
    expect(ruleChips(fr, { ...QUICK_RULES, allowNegative: true, scoreStep: 5 })).toEqual(['Scores négatifs', 'Pas de 5', '1–12 joueurs']);
  });

  it('lists the target, the final scoring, the round total and the round limit too', () => {
    const chips = ruleChips(fr, { ...QUICK_RULES, winCondition: 'lowest', targetScore: 100, finalScoring: true, roundTotal: 0, maxRounds: 5 });
    expect(chips).toEqual(
      expect.arrayContaining([fr.rules.chipEndAt(100), fr.rules.chipFinalScoring, fr.rules.chipRoundTotal(0), fr.roundWords.round.count(5)])
    );
  });

  it('writes the target of a game won on the highest total, and no chip for negative scores when they are refused', () => {
    expect(ruleChips(fr, { ...QUICK_RULES, allowNegative: false, targetScore: 500 })).toEqual([
      fr.rules.chipTarget(500),
      fr.rules.playersRange(1, 12),
    ]);
  });

  it('says what a press is worth in a point race, and nothing of negative scores', () => {
    expect(ruleChips(fr, withPressWorth(withCounting(QUICK_RULES, 'perPoint'), 5))).toEqual([
      fr.rules.chipTarget(50),
      fr.common.labelled(fr.rules.pressWorth, fr.rules.pressPoints(5)),
      fr.rules.playersRange(2, 6),
    ]);
  });

  it.each([
    ['highest', '↑ Highest score'],
    ['lowest', '↓ Lowest score'],
  ] as const)('names how the game is won when the %s total wins', (winCondition, label) => {
    expect(winLabel(en, { winCondition })).toBe(label);
  });

  it('names the counting of a finish order, whose win condition is not a choice', () => {
    expect(winLabel(fr, { winCondition: 'highest', calculator: 'finishOrder' })).toBe(fr.rules.countingFinishOrder);
  });
});
