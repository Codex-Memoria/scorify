import { countingOf } from '@/domain/game/counting';
import { canFloorTotals } from '@/domain/game/scoring';
import { targetEndOf } from '@/domain/game/targetEnd';
import type { Rules } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/** A rule a new game starts with, as the guide reads it out. */
export interface RuleLine {
  readonly label: string;
  readonly value: string;
}

/**
 * The guide's rule lines: the win condition and players always, negative scores where a round's score is typed, what a
 * press is worth where points are added as they are scored, any other rule only when it moves off its default.
 */
export function ruleLines(r: Readonly<Rules>, tr: Dict): readonly RuleLine[] {
  const yes = tr.guide.yes;
  const isPointRace = countingOf(r) === 'perPoint';
  const lines: RuleLine[] = [
    { label: tr.template.winCondition, value: r.winCondition === 'highest' ? tr.rules.highestOption : tr.rules.lowestOption },
  ];
  const add = (label: string, value: string): void => {
    lines.push({ label, value });
  };
  if (r.targetScore !== undefined) add(tr.template.target, tr.format.score(r.targetScore));
  const targetEnd = targetEndOf(r);
  if (targetEnd !== 'finishRound') add(tr.rules.targetEnd.title, tr.rules.targetEnd[targetEnd]);
  if (r.maxRounds !== undefined) add(roundWordingOf(tr, r).countLabel, String(r.maxRounds));
  if (r.finalScoring) add(tr.template.finalScoring, yes);
  if (r.roundTotal !== undefined) add(tr.template.roundTotal, tr.format.score(r.roundTotal));
  if (!isPointRace) add(tr.template.negative, r.allowNegative ? yes : tr.guide.no);
  if (r.floorAtZero && canFloorTotals(r)) add(tr.rules.floorAtZero, yes);
  if (isPointRace) add(tr.rules.pressWorth, tr.rules.pressPoints(r.scoreStep));
  else if (r.scoreStep > 1) add(tr.template.step, tr.format.score(r.scoreStep));
  add(tr.template.players, r.minPlayers === r.maxPlayers ? String(r.minPlayers) : `${r.minPlayers} – ${r.maxPlayers}`);
  if (r.teamPlay) add(tr.template.teamPlay, yes);
  if (r.rotatingDealer) add(tr.template.rotatingDealer, yes);
  if (r.calculator) add(tr.guide.calculator, tr.guide.calculators[r.calculator]);
  return lines;
}
