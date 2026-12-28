import type { Counting } from '@/domain/game/counting';
import { countingOf, firstTarget, nextTarget, withCounting, withPressWorth } from '@/domain/game/counting';
import type { RulesChange } from '@/domain/game/newGame';
import { DEFAULT_ROUND_LIMIT, rulesChange, stepRoundLimit, withFloorAtZero, withRoundLimit, withTarget, withTargetEnd } from '@/domain/game/newGame';
import type { BabyfootVariants, DartsVariants, Rules, TargetEnd, WinCondition } from '@/domain/game/types';
import { withVisitLimit } from '@/domain/rulesets/darts/darts';

/** The rules card's values and what each of its controls changes, the rules being given back whole. */
export interface RulesEdit {
  readonly rules: Rules;
  /** Whether the game is one of the user's or of the catalogue, not a quick game: its target and round limit can be adjusted. */
  readonly fromTemplate: boolean;
  /** The game's own target, which the reset link goes back to. */
  readonly savedTarget: number | undefined;
  /** How the adjusted target and round limit change the game, if they do. */
  readonly change: RulesChange | undefined;
  /** Whether rounds are counted in points or in wins. */
  readonly counting: Counting;
  readonly setCounting: (counting: Counting) => void;
  /** Sets the points a press is worth in a point race. */
  readonly setPressWorth: (step: number) => void;
  readonly setTarget: (target: number | undefined) => void;
  /** Gives a game without a target the usual one: a few wins, or the usual score for its win condition. */
  readonly addTarget: () => void;
  readonly stepTarget: (direction: -1 | 1) => void;
  /** Chooses what reaching the target does; finishing the round is the default, kept as no choice. */
  readonly setTargetEnd: (targetEnd: TargetEnd) => void;
  /** Floors the totals at 0, or lets them go below; going below is the default, kept as no choice. */
  readonly setFloorAtZero: (floored: boolean) => void;
  readonly setRoundLimit: (limit: number | undefined) => void;
  readonly addRoundLimit: () => void;
  readonly stepRoundLimit: (direction: -1 | 1) => void;
  readonly setWinCondition: (winCondition: WinCondition) => void;
  /** Sets the darts variants `change` names, keeping the others. */
  readonly setDarts: (change: DartsVariants) => void;
  /** Sets the baby-foot bar rules `change` names, keeping the others. */
  readonly setBabyfoot: (change: BabyfootVariants) => void;
  /** Sets the visits each player throws at most, or takes the limit off. */
  readonly setDartsVisits: (visits: number | undefined) => void;
}

/** A change of the rules, applied to them as they stand: two quick presses each build on the one before, drawn or not. */
export type ApplyRulesChange = (change: (rules: Rules) => Rules) => void;

/** What the rules card shows and does for `rules`, adjusted from `defaults`; each change goes to `apply`. */
export function rulesEditOf(rules: Readonly<Rules>, defaults: Readonly<Rules>, fromTemplate: boolean, apply: ApplyRulesChange): RulesEdit {
  return {
    rules,
    fromTemplate,
    savedTarget: defaults.targetScore,
    change: rulesChange(rules, defaults),
    counting: countingOf(rules),
    setCounting: (counting) => apply((latest) => withCounting(latest, counting)),
    setPressWorth: (step) => apply((latest) => withPressWorth(latest, step)),
    setTarget: (target) => apply((latest) => withTarget(latest, target)),
    addTarget: () => apply((latest) => withTarget(latest, firstTarget(latest))),
    // A step needs a target or a limit to start from; adding one is its own control.
    stepTarget: (direction) =>
      apply((latest) => (latest.targetScore === undefined ? latest : withTarget(latest, nextTarget(latest, latest.targetScore, direction)))),
    setTargetEnd: (targetEnd) => apply((latest) => withTargetEnd(latest, targetEnd)),
    setFloorAtZero: (floored) => apply((latest) => withFloorAtZero(latest, floored)),
    setRoundLimit: (limit) => apply((latest) => withRoundLimit(latest, limit)),
    addRoundLimit: () => apply((latest) => withRoundLimit(latest, DEFAULT_ROUND_LIMIT)),
    stepRoundLimit: (direction) =>
      apply((latest) => (latest.maxRounds === undefined ? latest : withRoundLimit(latest, stepRoundLimit(latest.maxRounds, direction)))),
    setWinCondition: (winCondition) => apply((latest) => ({ ...latest, winCondition })),
    setDarts: (change) => apply((latest) => ({ ...latest, darts: { ...latest.darts, ...change } })),
    setBabyfoot: (change) => apply((latest) => ({ ...latest, babyfoot: { ...latest.babyfoot, ...change } })),
    setDartsVisits: (visits) => apply((latest) => withVisitLimit(latest, visits)),
  };
}
