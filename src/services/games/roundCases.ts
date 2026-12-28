import { decodeDeal } from '@/domain/decode/decodeDeal';
import { DomainError } from '@/domain/errors';
import { appendDeal, canRestoreRound, DEAL_REFUSAL_KEYS, replaceDeal as replaceDealOf } from '@/domain/game/dealRounds';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import { appendRound, assertRoundExists, canDeleteRound, insertRound, removeRound, rescoreRound, roundAt, withRounds } from '@/domain/game/rounds';
import { appendSheet, replaceSheet } from '@/domain/game/sheetRounds';
import type { DealRecord, Game, GameRound, SheetEntries } from '@/domain/game/types';
import { assertWritable } from '@/domain/rulesets/yams/yams';
import type { RoundOptions } from './createGamesService';
import type { GameContext } from './gameContext';
import { forgettingRemovedRound } from './gameContext';

/** Appends a round, or replaces round `replaceIndex`, keeping what it recorded (GamesService.submitRound). */
export function submitRound(
  { requireGame, putGame, nowMs, store }: GameContext,
  gameId: GameId,
  scores: Readonly<Record<ParticipantId, number>>,
  { replaceIndex, ...record }: Readonly<RoundOptions> = {}
): Promise<Game> {
  const game = requireGame(gameId);
  if (replaceIndex !== undefined) assertRoundExists(game, replaceIndex);
  if (record.yams) assertWritable(game.rounds, record.yams);
  const rounds = replaceIndex === undefined ? appendRound(game.rounds, scores, record) : rescoreRound(game.rounds, replaceIndex, scores);
  return putGame(withRounds(game, rounds, nowMs()), forgettingRemovedRound(store, gameId));
}

/** Appends a round scored from `deal`, which it keeps (GamesService.submitDeal). */
export function submitDeal({ requireGame, putGame, nowMs, store }: GameContext, gameId: GameId, deal: Readonly<DealRecord>): Promise<Game> {
  const game = requireGame(gameId);
  assertReadable(deal);

  return putGame(withRounds(game, appendDeal(game, deal), nowMs()), forgettingRemovedRound(store, gameId));
}

/** Scores the end-of-game `sheet` as the next round, or in place of round `replaceIndex` (GamesService.submitSheet). */
export function submitSheet(
  { requireGame, putGame, nowMs, store }: GameContext,
  gameId: GameId,
  sheet: SheetEntries,
  replaceIndex?: number
): Promise<Game> {
  const game = requireGame(gameId);
  const rounds = replaceIndex === undefined ? appendSheet(game, sheet) : replaceSheet(game, replaceIndex, sheet);

  return putGame(withRounds(game, rounds, nowMs()), forgettingRemovedRound(store, gameId));
}

/** Scores round `index` again from `deal`, or refuses with the reason the domain gives (GamesService.replaceDeal). */
export function replaceDeal(
  { requireGame, putGame, nowMs, store }: GameContext,
  gameId: GameId,
  index: number,
  deal: Readonly<DealRecord>
): Promise<Game> {
  const game = requireGame(gameId);
  assertReadable(deal);
  const edit = replaceDealOf(game, index, deal);
  if (!edit.ok) throw new DomainError(DEAL_REFUSAL_KEYS[edit.reason]);

  return putGame(withRounds(game, edit.rounds, nowMs()), forgettingRemovedRound(store, gameId));
}

/** Removes round `index`, the later ones renumbered, and keeps it to be put back (GamesService.deleteRound). */
export async function deleteRound({ requireGame, putGame, nowMs }: GameContext, gameId: GameId, index: number): Promise<void> {
  const game = requireGame(gameId);
  await putGame(withoutRound(game, index, nowMs()), { removedRound: { gameId, round: roundAt(game, index) } });
}

/** Puts a removed round back at its own index, the later ones renumbered (GamesService.restoreRound). */
export async function restoreRound({ requireGame, putGame, nowMs }: GameContext, gameId: GameId, round: Readonly<GameRound>): Promise<void> {
  const game = requireGame(gameId);
  if (!canRestoreRound(game, round)) throw new DomainError('roundNotRestorable');
  await putGame(withRounds(game, insertRound(game.rounds, round), nowMs()), { removedRound: undefined });
}

/** Removes the last round, if any, without keeping it to be put back (GamesService.undoLastRound). */
export async function undoLastRound({ requireGame, putGame, nowMs, store }: GameContext, gameId: GameId): Promise<void> {
  const game = requireGame(gameId);
  if (game.rounds.length > 0) await putGame(withoutRound(game, game.rounds.length, nowMs()), forgettingRemovedRound(store, gameId));
}

/** Throws unless a stored game could be read back with `deal`; no sheet enters another, so it is a bug and gets no text of its own. */
function assertReadable(deal: Readonly<DealRecord>): void {
  const read = decodeDeal(deal);
  if (!read.ok) throw new Error(`Deal refused: ${read.error.message}`, { cause: read.error });
}

/** `game` without its round `index`, the later ones renumbered. */
function withoutRound(game: Readonly<Game>, index: number, nowMs: number): Game {
  // Screens offer the deletion only where canDeleteRound allows it: another is a bug.
  if (!canDeleteRound(game, index)) throw new Error(`Round ${index} of game ${game.id} holds or takes a litige`);
  return withRounds(game, removeRound(game.rounds, index), nowMs);
}
