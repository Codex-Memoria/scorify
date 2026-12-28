import type { DomainErrorKey } from '@/domain/errors';
import { carriedFrom, carriedPoints } from '@/domain/rulesets/belote/belote';
import { dealProblemOf, scoreOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import { appendRound, assertRoundExists, insertRound } from './rounds';
import type { DealRecord, Game, GameRound } from './types';

/**
 * Belote and Coinche rounds put in or replaced by a deal, never by scores given apart from it: the scores and
 * the held points come from the deal and from what the round before held, so a round put in here always holds
 * what its deal scores (decision 0040).
 */

/**
 * Why a deal does not replace a round: it was typed by hand and has none, the scoring no longer gives its
 * round what it was played with, its litige's points were taken by a later round, or the new deal is a litige
 * that a round before the last cannot hold.
 */
export type DealRefusal = 'noDeal' | 'diverged' | 'litigeTaken' | 'litigeNotLast';

/** The message each refusal has in the dictionaries, for the screens that show it and the services that throw it. */
export const DEAL_REFUSAL_KEYS: Readonly<Record<DealRefusal, DomainErrorKey>> = {
  noDeal: 'dealNoDeal',
  diverged: 'dealDiverged',
  litigeTaken: 'dealLitigeTaken',
  litigeNotLast: 'dealLitigeNotLast',
};

/** The rounds once a deal has replaced one, or why it cannot. */
export type DealEdit = { readonly ok: true; readonly rounds: GameRound[] } | { readonly ok: false; readonly reason: DealRefusal };

/** What a game must hold for its deals to be checked: its seats, rules and rounds. */
export type DealGame = Pick<Game, 'id' | 'participants' | 'rounds' | 'rulesSnapshot'>;

/**
 * The rounds followed by one scored from `deal`, with the points the last round held.
 * @throws Error when the deal does not fit the game, which no sheet enters.
 */
export function appendDeal(game: Readonly<Game>, deal: Readonly<DealRecord>): GameRound[] {
  const { scores, held } = scoreOfDeal(game, deal, carriedPoints(game));

  return appendRound(game.rounds, scores, { deal, ...(held ? { held } : {}) });
}

/** Why round `index` (1-based) cannot be replaced by a deal, none when it can: a litige a later round took would be counted twice or lost. */
export function dealLockOf(game: DealGame, index: number): Exclude<DealRefusal, 'litigeNotLast'> | undefined {
  const round = game.rounds[index - 1];
  if (!round?.deal) return 'noDeal';
  if (dealProblemOf(game, round)) return 'diverged';

  return round.held && index < game.rounds.length ? 'litigeTaken' : undefined;
}

/**
 * The rounds with round `index` (1-based) scored again from `deal` and the points the round before it held, or why not.
 * @throws Error when the game has no such round, or the deal does not fit it.
 */
export function replaceDeal(game: Readonly<Game>, index: number, deal: Readonly<DealRecord>): DealEdit {
  assertRoundExists(game, index);
  const lock = dealLockOf(game, index);
  if (lock) return { ok: false, reason: lock };
  const { scores, held } = scoreOfDeal(game, deal, carriedFrom(game.rulesSnapshot, game.rounds[index - 2]));
  if (held && index < game.rounds.length) return { ok: false, reason: 'litigeNotLast' };
  const replacement: GameRound = { index, scores, ...(held ? { held } : {}), deal };

  return { ok: true, rounds: game.rounds.map((round) => (round.index === index ? replacement : round)) };
}

/**
 * Whether `round`, a removed one, can be put back without the deal after it losing what it scores: it now carries what `round` holds.
 * @throws Error for an index that leaves a gap, as `insertRound` does.
 */
export function canRestoreRound(game: DealGame, round: Readonly<GameRound>): boolean {
  const restored = insertRound(game.rounds, round);
  const following = game.rounds[round.index - 1];
  const after = restored[round.index];
  if (!following?.deal || !after) return true;

  return dealProblemOf(game, following) !== undefined || dealProblemOf({ ...game, rounds: restored }, after) === undefined;
}
