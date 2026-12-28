import { countingOf, isFinishOrder } from '@/domain/game/counting';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/** The rule chips of a game's guide, then its player range. */
export function ruleChips(tr: Dict, rules: Readonly<Rules>): readonly string[] {
  const chips: string[] = [];
  const isPointRace = countingOf(rules) === 'perPoint';
  if (rules.targetScore !== undefined) {
    chips.push(rules.winCondition === 'highest' ? tr.rules.chipTarget(rules.targetScore) : tr.rules.chipEndAt(rules.targetScore));
  }
  if (rules.finalScoring) chips.push(tr.rules.chipFinalScoring);
  if (rules.roundTotal !== undefined) chips.push(tr.rules.chipRoundTotal(rules.roundTotal));
  if (rules.allowNegative && !isPointRace) chips.push(tr.rules.chipNegative);
  if (rules.maxRounds !== undefined) chips.push(roundWordingOf(tr, rules).count(rules.maxRounds));
  if (isPointRace) chips.push(tr.common.labelled(tr.rules.pressWorth, tr.rules.pressPoints(rules.scoreStep)));
  else if (rules.scoreStep > 1) chips.push(tr.rules.chipStep(rules.scoreStep));
  chips.push(tr.rules.playersRange(rules.minPlayers, rules.maxPlayers));
  return chips;
}

/** "↑ Highest score", "↓ Lowest score" or the finish order's counting name, the strong chip of a game's guide. */
export function winLabel(tr: Dict, rules: Pick<Rules, 'winCondition' | 'calculator'>): string {
  // The win condition of a finish order is not a choice: the strong chip names the counting instead.
  if (isFinishOrder(rules)) return tr.rules.countingFinishOrder;
  return rules.winCondition === 'highest' ? tr.rules.highestLong : tr.rules.lowestLong;
}
