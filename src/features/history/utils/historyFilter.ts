import type { PlayerId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';
import { isSeated } from '@/domain/game/seats';
import { playerIdsOf } from '@/domain/game/teams';
import type { Game } from '@/domain/game/types';

/** How far back the games go: all of them, or those of the current calendar month or year. */
export type HistoryPeriod = 'all' | 'month' | 'year';

/** A game the history can be narrowed to: its key (playedGameKey), and the name it is offered under. */
export interface HistoryGameChoice {
  readonly gameKey: string;
  readonly name: string;
}

/** What the games, running and finished, are narrowed to; without a game or a player, any one passes. */
export interface HistoryFilter {
  readonly period: HistoryPeriod;
  /** Keeps the name it was chosen under, so the filter still reads once no game of it is left to offer. */
  readonly game?: HistoryGameChoice | undefined;
  readonly playerId?: PlayerId | undefined;
}

/** The games and the registered players the filters offer, most played first. */
export interface HistoryChoices {
  readonly games: readonly HistoryGameChoice[];
  readonly playerIds: readonly PlayerId[];
}

/** The periods, in the order of their choices. */
export const HISTORY_PERIODS: readonly HistoryPeriod[] = ['all', 'month', 'year'];

/** The filter that keeps every game. */
export const NO_FILTER: HistoryFilter = { period: 'all' };

/** Whether the filter narrows anything down. */
export function isFiltering({ period, game, playerId }: Readonly<HistoryFilter>): boolean {
  return period !== 'all' || game !== undefined || playerId !== undefined;
}

/**
 * The games the filter keeps. A finished game is dated by its end and a running one by its start,
 * having no end; the period follows the phone's calendar at `nowMs`. A player passes in a team as
 * well as alone.
 */
export function filterGames<G extends Game>(games: readonly G[], filter: Readonly<HistoryFilter>, nowMs: number): G[] {
  const { period, game: chosen, playerId } = filter;
  return games.filter(
    (game) =>
      isInPeriod(datedAt(game), period, nowMs) &&
      (chosen === undefined || playedGameKey(game) === chosen.gameKey) &&
      (playerId === undefined || isSeated(game, playerId))
  );
}

/**
 * The games, each told by its key and named after its newest game, and the registered players of the
 * games, each ordered by how many games it has. `games` come newest first, as the store holds them.
 */
export function historyChoices(games: readonly Game[]): HistoryChoices {
  const choiceOf = new Map<string, HistoryGameChoice>();
  const gameCounts = new Map<HistoryGameChoice, number>();
  const players = new Map<PlayerId, number>();
  for (const game of games) {
    const gameKey = playedGameKey(game);
    const choice = choiceOf.get(gameKey) ?? { gameKey, name: game.name };
    choiceOf.set(gameKey, choice);
    gameCounts.set(choice, (gameCounts.get(choice) ?? 0) + 1);
    for (const id of new Set(game.participants.flatMap(playerIdsOf))) players.set(id, (players.get(id) ?? 0) + 1);
  }
  return { games: mostCountedFirst(gameCounts), playerIds: mostCountedFirst(players) };
}

/** The time a game is dated by: its end once finished, its start while running. */
export function datedAt(game: Game): number {
  return game.status === 'finished' ? game.endedAt : game.startedAt;
}

function isInPeriod(atMs: number, period: HistoryPeriod, nowMs: number): boolean {
  if (period === 'all') return true;
  const at = new Date(atMs);
  const now = new Date(nowMs);
  const isSameYear = at.getFullYear() === now.getFullYear();
  return period === 'year' ? isSameYear : isSameYear && at.getMonth() === now.getMonth();
}

/** The keys by count, highest first; ties keep the order the keys were met in, the newest game first in the store. */
function mostCountedFirst<K>(counts: ReadonlyMap<K, number>): K[] {
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([key]) => key);
}
