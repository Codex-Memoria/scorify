import { traitsOf } from './calculators';
import { PER_POINT_SEATS, PER_POINT_STEPS, PER_POINT_TARGETS } from '@/domain/rulesets/match/perPoint';
import { stepTarget } from './newGame';
import { MAX_PLAYERS } from './playerRange';
import { defaultTarget, QUICK_RULES } from './scoring';
import type { Rules } from './types';

/**
 * How a game is counted: points typed for each seat, one winner named each round (the `wins`
 * calculator), the seats placed in the order they finish (the `finishOrder` calculator), or points
 * added as they are scored, up to a target (the `perPoint` calculator).
 */
export type Counting = 'points' | 'wins' | 'finishOrder' | 'perPoint';

/** The wins a game counted in wins asks for once a target is switched on: a short match, as in Love Letter. */
export const DEFAULT_WIN_TARGET = 3;

/** How `rules` count a round. */
export function countingOf(rules: Pick<Rules, 'calculator'>): Counting {
  if (rules.calculator === 'wins') return 'wins';
  if (rules.calculator === 'perPoint') return 'perPoint';
  return isFinishOrder(rules) ? 'finishOrder' : 'points';
}

/** Whether `rules` count a game in finish order: one round placing every seat, with ranking points. */
export function isFinishOrder(rules: Pick<Rules, 'calculator'>): boolean {
  return rules.calculator === 'finishOrder';
}

/** The fewest seats a game can ask for: a finish order and a point race set seats against each other, so they need two; any other game, one. */
export function minimumSeats(rules: Readonly<Pick<Rules, 'calculator'>>): number {
  return isFinishOrder(rules) || rules.calculator === 'perPoint' ? 2 : 1;
}

/** The most seats a game can ask for: a point race shows a card for each on one screen, so six; teams share a card, so they take as many as any game. */
export function maximumSeats(rules: Readonly<Pick<Rules, 'calculator' | 'teamPlay'>>): number {
  return rules.calculator === 'perPoint' && !rules.teamPlay ? PER_POINT_SEATS.max : MAX_PLAYERS;
}

/** Whether a game can switch between points, wins, finish order and point by point: not one whose own calculator (Skyjo, Mölkky...) decides how it counts. */
export function canChooseCounting(rules: Pick<Rules, 'calculator'>): boolean {
  return traitsOf(rules).choosesCounting;
}

/**
 * `rules` counted in points, in wins, in finish order or point by point. The target goes, since 500 points, 3 wins
 * and a finish order do not compare. In wins the round limit stays, a round being a round, and what
 * only a points sheet uses goes: what reaching the target does, final scoring, round total, dealer, teams
 * and the floor on totals. A finish order is one round, so it drops the round limit too, and keeps the
 * teams (a team is one seat, decision 0003); it places seats against each other, so it asks for two at least.
 */
export function withCounting(rules: Readonly<Rules>, counting: Counting): Rules {
  const from = countingOf(rules);
  if (from === counting) return rules;
  const { calculator: _calculator, targetScore: _target, ...kept } = rules;
  const points = from === 'finishOrder' || from === 'perPoint' ? backInFreeEntry(kept, from) : kept;
  if (counting === 'wins') return inWins(points);
  if (counting === 'finishOrder') return inFinishOrder(points);
  if (counting === 'perPoint') return inPerPoint(points);
  return points;
}

/** The target a game gets when one is switched on: a few wins, or the usual score for its win condition. */
export function firstTarget(rules: Pick<Rules, 'calculator' | 'winCondition'>): number {
  const counting = countingOf(rules);
  if (counting === 'perPoint') return PER_POINT_TARGETS.preset;
  return counting === 'wins' ? DEFAULT_WIN_TARGET : defaultTarget(rules.winCondition);
}

/**
 * `target` one step up or down: one press at a time between the bounds in a point race, which always has a target;
 * one win at a time in wins, by `stepTarget` in points, where below the first step there is none.
 */
export function nextTarget(rules: Pick<Rules, 'calculator' | 'scoreStep'>, target: number, direction: -1 | 1): number | undefined {
  if (rules.calculator === 'perPoint') {
    const { min, max } = targetBounds(rules.scoreStep);

    return Math.min(max, Math.max(min, target + direction * rules.scoreStep));
  }
  const next = countingOf(rules) === 'wins' ? target + direction : stepTarget(target, direction);
  return next >= 1 && next !== target ? next : undefined;
}

/** The targets a point race can ask for when a press is worth `step` points. */
export function targetBounds(step: number): { readonly min: number; readonly max: number } {
  return { min: PER_POINT_TARGETS.min * step, max: PER_POINT_TARGETS.max * step };
}

/** A point race whose press is worth `step` points, its target as many presses away. */
export function withPressWorth(rules: Readonly<Rules>, step: number): Rules {
  const presses = (rules.targetScore ?? firstTarget(rules)) / rules.scoreStep;

  return { ...rules, scoreStep: step, targetScore: presses * step };
}

/**
 * `rules` with the settings a finish order or a point race imposed back to free entry's usual ones, whatever counts next: a
 * finish order allows no negative score, both ask for two seats, a point race for six at most and for what a press is worth.
 */
function backInFreeEntry(rules: Readonly<Rules>, from: 'finishOrder' | 'perPoint'): Rules {
  const startsAtFloor = rules.minPlayers === minimumSeats({ calculator: 'finishOrder' });
  return {
    ...rules,
    ...(from === 'perPoint' ? { scoreStep: QUICK_RULES.scoreStep } : {}),
    allowNegative: true,
    minPlayers: startsAtFloor ? minimumSeats({}) : rules.minPlayers,
    maxPlayers: Math.max(rules.maxPlayers, QUICK_RULES.maxPlayers),
  };
}

/** `rules` counted in wins, the most wins winning. */
function inWins(rules: Readonly<Rules>): Rules {
  const {
    onTarget: _onTarget,
    finalScoring: _final,
    sheetLines: _lines,
    roundTotal: _total,
    rotatingDealer: _dealer,
    teamPlay: _teams,
    teamCount: _count,
    floorAtZero: _floor,
    ...wins
  } = rules;
  return { ...wins, calculator: 'wins', winCondition: 'highest' };
}

/** `rules` counted in finish order: one round whose points are the seats minus the place, the most winning, for two seats at least. */
function inFinishOrder(rules: Readonly<Rules>): Rules {
  const {
    onTarget: _onTarget,
    maxRounds: _rounds,
    finalScoring: _final,
    sheetLines: _lines,
    roundTotal: _total,
    rotatingDealer: _dealer,
    floorAtZero: _floor,
    ...order
  } = rules;
  const seats = minimumSeats({ calculator: 'finishOrder' });
  const minPlayers = Math.max(order.minPlayers, seats);
  return {
    ...order,
    calculator: 'finishOrder',
    winCondition: 'highest',
    allowNegative: false,
    minPlayers,
    maxPlayers: Math.max(order.maxPlayers, minPlayers),
  };
}

/**
 * `rules` counted point by point: the most points win, from a target the game always has, for two to six seats, a press
 * worth a point until the game says more. A series of presses can take points off, so a round can be negative. The table
 * closes the game, so it drops the round limit and what only a points sheet uses, and keeps the teams (a team is one seat).
 */
function inPerPoint(rules: Readonly<Rules>): Rules {
  const {
    onTarget: _onTarget,
    maxRounds: _rounds,
    finalScoring: _final,
    sheetLines: _lines,
    roundTotal: _total,
    rotatingDealer: _dealer,
    floorAtZero: _floor,
    ...race
  } = rules;
  const most = maximumSeats({ ...race, calculator: 'perPoint' });
  const minPlayers = Math.min(most, Math.max(race.minPlayers, PER_POINT_SEATS.min));
  return {
    ...race,
    calculator: 'perPoint',
    winCondition: 'highest',
    allowNegative: true,
    scoreStep: PER_POINT_STEPS[0],
    targetScore: PER_POINT_TARGETS.preset,
    minPlayers,
    maxPlayers: Math.max(minPlayers, Math.min(race.maxPlayers, most)),
  };
}
