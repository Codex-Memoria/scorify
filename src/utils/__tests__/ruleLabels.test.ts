import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { inlineList } from '@/utils/inlineList';
import { rulesSummary, templateBadge } from '@/utils/ruleLabels';
import { QUICK_RULES } from '@/domain/game/scoring';
import en from '@/i18n/en';
import fr from '@/i18n/fr';

describe('rule labels', () => {
  it('sums up the rules in the language it is given', () => {
    const rules = { ...QUICK_RULES, winCondition: 'highest' as const, targetScore: 500 };
    expect(rulesSummary(fr, rules)).toBe('↑\xa0Plus\xa0grand\xa0· objectif\xa0500');
    expect(rulesSummary(en, rules)).toBe('↑\xa0Highest\xa0· target\xa0500');
  });

  it('says how each kind of game ends', () => {
    const lowest = { ...QUICK_RULES, winCondition: 'lowest' as const, targetScore: 100 };
    expect(rulesSummary(fr, lowest)).toBe(inlineList([fr.rules.lowestShort, fr.rules.endAt(100)]));
    expect(rulesSummary(fr, { ...QUICK_RULES, finalScoring: true })).toBe(inlineList([fr.rules.highestShort, fr.rules.finalScoring]));
    expect(rulesSummary(fr, { ...QUICK_RULES, maxRounds: 13 })).toBe(inlineList([fr.rules.highestShort, fr.roundWords.round.count(13)]));
    expect(rulesSummary(fr, QUICK_RULES)).toBe(inlineList([fr.rules.highestShort, fr.rules.manualEnd]));
  });

  it('sums a finish order up by its name, which says it has no points to win nor an end to set', () => {
    expect(rulesSummary(fr, { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false })).toBe(fr.rules.countingFinishOrder);
  });

  it('keeps each half whole, so the summary can only break after its dot', () => {
    const summary = rulesSummary(fr, { ...QUICK_RULES, maxRounds: 10 });

    expect(summary.split(' ')).toEqual(['↑\xa0Plus\xa0grand\xa0·', '10\xa0tours']);
  });

  it('badges a game with its initials, on the brand colours for one game in seven and a tint otherwise', () => {
    const badges = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => templateBadge(classic, { id, name: 'Mille Sabords' }));

    expect(badges.every((b) => b.text === 'MS')).toBe(true);
    expect(badges.some((b) => b.bg === classic.colors.hero)).toBe(true);
    expect(badges.some((b) => b.bg !== classic.colors.hero)).toBe(true);
    // On the header, the initials are written in the primary as it reads there.
    const onHero = badges.filter((b) => b.bg === classic.colors.hero);
    expect(onHero.every((b) => b.fg === classic.colors.heroPrimary.bg)).toBe(true);
  });
});
