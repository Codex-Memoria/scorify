import { countingOf, isFinishOrder } from '@/domain/game/counting';
import type { Rules } from '@/domain/game/types';
import type { Theme } from '@/theme/theme.types';
import { playerColor } from '@/theme/themes';
import { withAlpha } from '@/theme/color';
import type { Dict } from '@/i18n';
import { initials } from '@/lib/initials';
import { inlineList } from '@/utils/inlineList';
import { roundWordingOf } from '@/utils/roundWording';

/**
 * Short texts and badges describing a game's rules: the card's summary « ↑ Plus grand · objectif 6 000 »
 * and the initials badge.
 */

/** A game's badge: its initials on a tint. */
export interface GameBadge {
  readonly bg: string;
  readonly fg: string;
  readonly text: string;
}

/** How much of a palette colour tints a game's badge, its initials drawn in the colour itself. */
export const BADGE_TINT_ALPHA = 0.2;

/** "↑ Plus grand · objectif 6 000", "↓ Plus petit · fin à 100", "↑ Plus grand · 13 tours"; a line breaks only after the dot. */
export function rulesSummary(tr: Dict, rules: Rules): string {
  // A finish order has no points to win nor an end to set: its name says both.
  if (isFinishOrder(rules)) return tr.rules.countingFinishOrder;
  const direction = rules.winCondition === 'highest' ? tr.rules.highestShort : tr.rules.lowestShort;
  return inlineList([direction, endOf(tr, rules)]);
}

/** Who wins, in a few words, a darts game being won by the first player down to 0; a finish order and a point race name their counting. */
export function whoWins(tr: Dict, rules: Readonly<Pick<Rules, 'winCondition' | 'calculator'>>): string {
  if (rules.calculator === 'darts') return tr.darts.firstToZero;
  if (isFinishOrder(rules)) return tr.rules.countingFinishOrder;
  if (rules.calculator === 'perPoint') return tr.rules.countingPerPoint;
  return rules.winCondition === 'highest' ? tr.rules.highestWins : tr.rules.lowestWins;
}

/** Who wins a game counted in points, whose totals alone do not say whether high is good; none for the other countings. */
export function winDirection(tr: Dict, rules: Readonly<Pick<Rules, 'winCondition' | 'calculator'>>): string | undefined {
  return countingOf(rules) === 'points' ? whoWins(tr, rules) : undefined;
}

/** How the game ends first: its target, its final count, its number of rounds, or by hand. */
function endOf(tr: Dict, rules: Rules): string {
  if (rules.targetScore === undefined && rules.finalScoring) return tr.rules.finalScoring;

  return gameEnds(tr, rules)[0] ?? tr.rules.manualEnd;
}

/** Every end the rules set, the target first then the number of rounds, or by hand without one. */
export function gameEnds(tr: Dict, rules: Rules): string[] {
  const { targetScore, maxRounds, winCondition } = rules;
  const ends = [
    ...(targetScore === undefined ? [] : [winCondition === 'highest' ? tr.rules.target(targetScore) : tr.rules.endAt(targetScore)]),
    ...(maxRounds === undefined ? [] : [roundWordingOf(tr, rules).count(maxRounds)]),
  ];

  return ends.length > 0 ? ends : [tr.rules.manualEnd];
}

/** Tinted badge colours derived from the player palette; a game whose id hashes to a multiple of 7 takes the brand colours. */
export function templateBadge(th: Theme, template: Readonly<{ id: string; name: string }>): GameBadge {
  // Two letters: "MS" for Mille Sabords, "7W" for 7 Wonders.
  const text = initials(template.name);
  let hash = 0;
  for (const char of template.id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  if (hash % 7 === 0) return { bg: th.colors.hero, fg: th.colors.heroPrimary.bg, text };
  const color = playerColor(th, hash);
  return { bg: withAlpha(color.bg, BADGE_TINT_ALPHA), fg: th.colors.text, text };
}
