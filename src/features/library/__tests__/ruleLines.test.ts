import { describe, expect, it } from '@jest/globals';
import { withCounting, withPressWorth } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { ruleLines } from '@/features/library/utils/ruleLines';

describe('ruleLines', () => {
  it('reads out the rules a game sets and leaves out those it does not', () => {
    const lines = ruleLines({ ...QUICK_RULES, targetScore: 500, minPlayers: 2, maxPlayers: 10, calculator: 'uno' }, fr);
    const labels = lines.map((l) => l.label);

    expect(labels).toContain(fr.template.target);
    expect(labels).not.toContain(fr.roundWords.round.countLabel);
    expect(lines.find((l) => l.label === fr.template.players)?.value).toBe('2 – 10');
    expect(lines.find((l) => l.label === fr.guide.calculator)?.value).toBe(fr.guide.calculators.uno);
  });

  it('says what reaching the target does when it is not the default of finishing the round', () => {
    const endOf = (rules: Rules) => ruleLines(rules, fr).find((l) => l.label === fr.rules.targetEnd.title);
    const targeted: Rules = { ...QUICK_RULES, targetScore: 6000 };

    expect(endOf({ ...targeted, onTarget: 'oneMoreRound' })?.value).toBe(fr.rules.targetEnd.oneMoreRound);
    expect(endOf({ ...targeted, onTarget: 'immediate' })?.value).toBe(fr.rules.targetEnd.immediate);
    expect(endOf(targeted)).toBeUndefined();
  });

  it('says when the total does not go below 0, and only for a game that can floor it', () => {
    const floorOf = (rules: Rules) => ruleLines(rules, fr).find((l) => l.label === fr.rules.floorAtZero)?.value;

    expect(floorOf({ ...QUICK_RULES, floorAtZero: true })).toBe(fr.guide.yes);
    expect(floorOf(QUICK_RULES)).toBeUndefined();
    expect(floorOf({ ...QUICK_RULES, allowNegative: false, floorAtZero: true })).toBeUndefined();
  });

  it('says what a press is worth in a point race, whose rounds nobody types a negative score or a step for', () => {
    const lines = ruleLines(withPressWorth(withCounting(QUICK_RULES, 'perPoint'), 10), fr);

    expect(lines.find((l) => l.label === fr.rules.pressWorth)?.value).toBe(fr.rules.pressPoints(10));
    expect(lines.map((l) => l.label)).not.toEqual(expect.arrayContaining([fr.template.negative]));
    expect(lines.map((l) => l.label)).not.toEqual(expect.arrayContaining([fr.template.step]));
  });

  it.each([
    ['a round limit', { maxRounds: 5 }, fr.roundWords.round.countLabel, '5'],
    ['a mène limit', { calculator: 'petanque', maxRounds: 5 }, fr.roundWords.mene.countLabel, '5'],
    ['the final scoring', { finalScoring: true }, fr.template.finalScoring, fr.guide.yes],
    ['a round total', { roundTotal: 0 }, fr.template.roundTotal, fr.format.score(0)],
    ['a score step above 1', { scoreStep: 5 }, fr.template.step, fr.format.score(5)],
    ['teams', { teamPlay: true }, fr.template.teamPlay, fr.guide.yes],
    ['a rotating dealer', { rotatingDealer: true }, fr.template.rotatingDealer, fr.guide.yes],
  ] as const)('reads out %s when the game sets it', (_rule, rules, label, value) => {
    expect(ruleLines({ ...QUICK_RULES, ...rules }, fr).find((line) => line.label === label)?.value).toBe(value);
  });

  it('names one number of players when the game takes only one', () => {
    expect(ruleLines({ ...QUICK_RULES, minPlayers: 4, maxPlayers: 4 }, fr).find((l) => l.label === fr.template.players)?.value).toBe('4');
  });
});
