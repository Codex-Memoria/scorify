import { DomainError } from '@/domain/errors';
import { distinctColors, PALETTE_SIZE } from './colors';
import { sameName } from './playerNames';
import { buildTeams, teamCountOf } from './teams';
import type { NewSeat, NewSoloSeat, Rules, TargetEnd } from './types';

/** Adjusting a new game before it starts: who can sit down, and the target and round-limit steppers. */

/** Why the table cannot start yet: too many, too few, too few to make the teams, or nobody at all. */
export type LineUpIssue = 'tooMany' | 'tooFew' | 'tooFewForTeams' | 'empty';

/** Why `seats` seats cannot start a game under these rules, or undefined when they can. */
export function lineUpIssue(seats: number, rules: Pick<Rules, 'minPlayers' | 'maxPlayers' | 'teamPlay' | 'teamCount'>): LineUpIssue | undefined {
  if (seats > rules.maxPlayers) return 'tooMany';
  if (seats < rules.minPlayers && rules.minPlayers > 1) return 'tooFew';
  if (rules.teamPlay && seats < teamCountOf(rules)) return 'tooFewForTeams';
  return seats === 0 ? 'empty' : undefined;
}

/** One step up or down from `target`; down never goes below one step, nor above `target`. */
export function stepTarget(target: number, direction: -1 | 1): number {
  if (direction === 1) return target + targetStep(target);
  // The step of the bracket below, so that 190, up and down again, is 190 and not 150.
  const step = targetStep(target - 1);

  return Math.min(target, Math.max(step, target - step));
}

/** The target's step: 500 from 1,000 points, 50 from 200, 10 below. */
function targetStep(target: number): number {
  if (target >= 1000) return 500;
  if (target >= 200) return 50;
  return 10;
}

/** The round limit a game gets when one is switched on, in the editor or for a new game. */
export const DEFAULT_ROUND_LIMIT = 10;

/** `rules` with `targetScore` as its target, or without a target, and so without what reaching it does, when it is undefined. */
export function withTarget(rules: Readonly<Rules>, targetScore: number | undefined): Rules {
  const { targetScore: _previous, ...rest } = rules;
  if (targetScore !== undefined) return { ...rest, targetScore };
  const { onTarget: _targetEnd, ...withoutTarget } = rest;
  return withoutTarget;
}

/** `rules` with `targetEnd` as what reaching the target does; the default, finishing the round, is the absence of the field. */
export function withTargetEnd(rules: Readonly<Rules>, targetEnd: TargetEnd): Rules {
  const { onTarget: _previous, ...rest } = rules;
  return targetEnd === 'finishRound' ? rest : { ...rest, onTarget: targetEnd };
}

/** `rules` with totals floored at 0, or not floored when `floored` is false: letting them go below is the absence of the field. */
export function withFloorAtZero(rules: Readonly<Rules>, floored: boolean): Rules {
  const { floorAtZero: _previous, ...rest } = rules;
  return floored ? { ...rest, floorAtZero: true } : rest;
}

/** `rules` with `maxRounds` as its round limit, or without a limit when it is undefined. */
export function withRoundLimit(rules: Readonly<Rules>, maxRounds: number | undefined): Rules {
  const { maxRounds: _previous, ...rest } = rules;
  return maxRounds === undefined ? rest : { ...rest, maxRounds };
}

/** One round more or less; below one round the game has no limit. */
export function stepRoundLimit(limit: number, direction: -1 | 1): number | undefined {
  const next = limit + direction;
  return next >= 1 ? next : undefined;
}

/** How an adjusted target or round limit changes the saved game: it ends sooner (`shorter`) or later (`longer`). */
export type RulesChange = 'shorter' | 'longer';

/**
 * How `rules` change the saved game's `defaults`, undefined when neither target nor round limit is nearer or further. A
 * target counts in steps: in a point race, 100 points by 10 are as far as 10 by 1.
 */
export function rulesChange(
  rules: Pick<Rules, 'targetScore' | 'scoreStep' | 'maxRounds'>,
  defaults: Pick<Rules, 'targetScore' | 'scoreStep' | 'maxRounds'>
): RulesChange | undefined {
  const [target, usual] = [stepsToTarget(rules), stepsToTarget(defaults)];
  if (target === usual && rules.maxRounds === defaults.maxRounds) return undefined;
  const sooner = target < usual || (rules.maxRounds ?? Infinity) < (defaults.maxRounds ?? Infinity);
  return sooner ? 'shorter' : 'longer';
}

const stepsToTarget = ({ targetScore = Infinity, scoreStep }: Pick<Rules, 'targetScore' | 'scoreStep'>): number => targetScore / scoreStep;

/**
 * Refuses a guest named like one already at the table: guests are told apart by name, there as in
 * the score sheet.
 * @throws DomainError `nameTaken`.
 */
export function checkGuestName(seats: readonly { readonly guestName?: string }[], name: string): void {
  if (seats.some((s) => s.guestName !== undefined && sameName(s.guestName, name))) throw new DomainError('nameTaken');
}

/**
 * Who a set-up game starts with: the seats, or the teams `assignment` makes of them in a team game,
 * each in a colour of its own so the charts stay readable.
 */
export function lineUpParticipants(
  seats: readonly NewSoloSeat[],
  {
    rules,
    assignment,
    teamNames,
  }: {
    readonly rules: Pick<Rules, 'teamPlay'>;
    readonly assignment: readonly number[];
    readonly teamNames: readonly string[];
  }
): NewSeat[] {
  const lineUp = rules.teamPlay ? buildTeams(seats, assignment, teamNames) : seats;
  return distinctColors(lineUp, PALETTE_SIZE);
}
