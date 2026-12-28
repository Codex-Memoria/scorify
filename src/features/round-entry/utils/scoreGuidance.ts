import { shouldNameStep } from '@/domain/game/scoreStepper';
import type { Dict } from '@/i18n';

/** What a game's score fields take: whole numbers, negatives or not, and the step they go by. */
export interface ScoreFieldRules {
  readonly allowNegative: boolean;
  readonly step: number;
}

/** The guidance in two parts, so the note can set the step's amount apart as a score. */
export interface ScoreGuidance {
  /** « Nombres entiers, négatifs possibles ». */
  readonly lead: string;
  /** What introduces the step and its amount; absent for a step of 1. */
  readonly step?: { readonly prefix: string; readonly amount: string };
}

/** What the sheet says once at the top: whole numbers, negatives when the game allows them, and the step when it is not 1. */
export function scoreGuidance(tr: Dict, { allowNegative, step }: Readonly<ScoreFieldRules>): ScoreGuidance {
  const lead = `${tr.round.wholeNumbers}${allowNegative ? tr.round.negativeNote : ''}`;
  if (!shouldNameStep(step)) return { lead };
  return { lead, step: { prefix: tr.round.byStep, amount: tr.format.score(step) } };
}

/** The same guidance as one sentence, a field's hint: a screen reader reads « , par 100 » with its pause. */
export function scoreHint(tr: Dict, rules: Readonly<ScoreFieldRules>): string {
  const { lead, step } = scoreGuidance(tr, rules);
  return step ? `${lead}${step.prefix}${step.amount}` : lead;
}
