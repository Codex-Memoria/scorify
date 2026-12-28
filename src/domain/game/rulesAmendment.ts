import { traitsOf } from './calculators';
import { checkEnd } from './endConditions';
import type { EndCheck } from './endConditions';
import type { LineUpIssue } from './newGame';
import { lineUpIssue, withRoundLimit, withTarget } from './newGame';
import { applicableRules } from './applicableRules';
import { withRounds } from './rounds';
import type { Game, Rules } from './types';

/**
 * Changing the rules of a running game (decision 0044): all of them before its first round, then only when it
 * ends, since the rounds played were scored under the others.
 */

/** Which of a game's two ends can still change once a round is played, one at least. */
export interface EndOpening {
  readonly kind: 'end';
  readonly target: boolean;
  readonly roundLimit: boolean;
}

/** What of a game's rules can still change. */
export type RulesOpening = { readonly kind: 'all' } | EndOpening | { readonly kind: 'none' };

/** What of the rules of `game` can still change. */
export function rulesOpeningOf(game: Pick<Game, 'status' | 'rounds' | 'rulesSnapshot'>): RulesOpening {
  if (game.status !== 'running') return { kind: 'none' };
  if (game.rounds.length === 0) return { kind: 'all' };
  const { targetScoresRounds, roundLimit } = traitsOf(game.rulesSnapshot);
  const target = !targetScoresRounds;

  return target || roundLimit ? { kind: 'end', target, roundLimit } : { kind: 'none' };
}

/** The rules `game` takes from `wanted`: those that can still change, the others left as they are. */
export function amendedRules(game: Pick<Game, 'status' | 'rounds' | 'rulesSnapshot'>, wanted: Readonly<Rules>): Rules {
  const opening = rulesOpeningOf(game);
  if (opening.kind === 'none') return game.rulesSnapshot;
  if (opening.kind === 'all') return applicableRules(wanted);
  const aimed = opening.target ? withTarget(game.rulesSnapshot, wanted.targetScore) : game.rulesSnapshot;

  return applicableRules(opening.roundLimit ? withRoundLimit(aimed, wanted.maxRounds) : aimed);
}

/** Why the seats of `game` cannot play under `wanted`, none when they can: a game under way keeps the table it has. */
export function amendmentIssue(game: Pick<Game, 'rounds' | 'participants'>, wanted: Readonly<Rules>): LineUpIssue | undefined {
  if (game.rounds.length > 0) return undefined;
  const people = game.participants.reduce((sum, { members }) => sum + (members?.length ?? 1), 0);

  return lineUpIssue(people, wanted);
}

/** Whether `game` ends as soon as it takes `wanted`, why, and who is already at the target. */
export function endOnAmendment(game: Readonly<Game>, wanted: Readonly<Rules>): EndCheck {
  return checkEnd({ ...game, rulesSnapshot: amendedRules(game, wanted) });
}

/**
 * `game` under the rules it takes from `wanted`, over at `nowMs` when they end it. Screens offer the change only
 * where `rulesOpeningOf` allows it and the seats fit: another call is a bug, so it throws.
 */
export function withAmendedRules(game: Readonly<Game>, wanted: Readonly<Rules>, nowMs: number): Game {
  if (rulesOpeningOf(game).kind === 'none') throw new Error(`The rules of game ${game.id} can no longer change`);
  const issue = amendmentIssue(game, wanted);
  if (issue) throw new Error(`The seats of game ${game.id} do not fit the rules: ${issue}`);

  return withRounds({ ...game, rulesSnapshot: amendedRules(game, wanted) }, game.rounds, nowMs);
}
