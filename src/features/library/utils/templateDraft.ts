import type { Counting } from '@/domain/game/counting';
import { firstTarget, maximumSeats, withCounting } from '@/domain/game/counting';
import { DEFAULT_ROUND_LIMIT } from '@/domain/game/newGame';
import { withLineSubtracting } from '@/domain/game/sheetComposition';
import { hasQuickButtonsByDefault } from '@/domain/game/scoring';
import type { GameTemplate, TargetEnd, TemplateDraft } from '@/domain/game/types';

/** The editor's draft of a saved game: how a change applies to it, and the score steps it offers. */

/** The optional rules an editor switch turns off. */
type ClearableRule = 'targetScore' | 'onTarget' | 'maxRounds' | 'finalScoring' | 'roundTotal' | 'teamPlay' | 'rotatingDealer' | 'floorAtZero';

/** A change to the game being edited: fields to set, or an optional rule to turn off. */
export type DraftPatch = Partial<GameTemplate> | { readonly clear: ClearableRule };

/** The score steps offered, from single points to the thousands of dice games. */
const SCORE_STEPS: readonly number[] = [1, 5, 10, 25, 50, 100, 500, 1000];

/** The next offered step above `step`, or `step` at the top. */
export function raiseStep(step: number): number {
  return SCORE_STEPS.find((s) => s > step) ?? step;
}

/** The next offered step below `step`, or `step` at the bottom. */
export function lowerStep(step: number): number {
  return [...SCORE_STEPS].reverse().find((s) => s < step) ?? step;
}

/**
 * The change a new score step makes: the quick buttons follow the step's default while they stand at the old step's,
 * a choice made against it being kept.
 */
export function scoreStepChosen(draft: Pick<TemplateDraft, 'scoreStep' | 'quickButtons'>, scoreStep: number): DraftPatch {
  const follows = draft.quickButtons === hasQuickButtonsByDefault(draft.scoreStep);
  return follows ? { scoreStep, quickButtons: hasQuickButtonsByDefault(scoreStep) } : { scoreStep };
}

/**
 * `draft` with `patch` applied: its fields set, or the one it clears left out.
 * Without negative scores nothing takes a total down, so no floor stays; without a target, what
 * reaching it does has nothing to apply to; a point race out of teams shows a card for each player, so its seats come
 * back to what a screen holds.
 */
export function withPatch(draft: Readonly<TemplateDraft>, patch: DraftPatch): TemplateDraft {
  const next = 'clear' in patch ? cleared(draft, patch.clear) : { ...draft, ...patch };
  const floored = next.allowNegative ? next : cleared(next, 'floorAtZero');

  return withinSeats(floored.targetScore === undefined ? cleared(floored, 'onTarget') : floored);
}

/** `draft` with its player range brought under the most seats it can ask for. */
function withinSeats(draft: Readonly<TemplateDraft>): TemplateDraft {
  const most = maximumSeats(draft);

  return { ...draft, minPlayers: Math.min(draft.minPlayers, most), maxPlayers: Math.min(draft.maxPlayers, most) };
}

function cleared(draft: Readonly<TemplateDraft>, rule: ClearableRule): TemplateDraft {
  const { [rule]: _cleared, ...kept } = draft;
  return kept;
}

/** `draft` counted another way (withCounting), still named and tied to the games it stands for. */
export function withDraftCounting(draft: Readonly<TemplateDraft>, counting: Counting): TemplateDraft {
  const { id, name, catalogId, ...rules } = draft;
  const identity: Pick<TemplateDraft, 'id' | 'name' | 'catalogId'> = catalogId === undefined ? { id, name } : { id, name, catalogId };
  return { ...withCounting(rules, counting), ...identity };
}

/** The change a target switch makes: the usual target on (firstTarget), none off. */
export function targetSwitched(draft: Pick<GameTemplate, 'calculator' | 'winCondition'>, on: boolean): DraftPatch {
  return on ? { targetScore: firstTarget(draft) } : { clear: 'targetScore' };
}

/** The change choosing what reaching the target does makes; finishing the round, the default, is the absence of the field. */
export function targetEndChosen(targetEnd: TargetEnd): DraftPatch {
  return targetEnd === 'finishRound' ? { clear: 'onTarget' } : { onTarget: targetEnd };
}

/** The change the floor on totals makes: on sets it, off is the absence of the field. */
export function floorAtZeroChosen(floored: boolean): DraftPatch {
  return floored ? { floorAtZero: true } : { clear: 'floorAtZero' };
}

/** The change taking a line off the total makes: the game then counts negatives, a total being able to go below zero. */
export function lineSubtractingChosen(draft: Pick<TemplateDraft, 'sheetLines'>, id: string, subtracts: boolean): DraftPatch {
  const sheetLines = withLineSubtracting(draft.sheetLines ?? [], id, subtracts);

  return subtracts ? { sheetLines, allowNegative: true } : { sheetLines };
}

/** The change a round limit switch makes: the usual limit on, none off. */
export function roundLimitSwitched(on: boolean): DraftPatch {
  return on ? { maxRounds: DEFAULT_ROUND_LIMIT } : { clear: 'maxRounds' };
}
