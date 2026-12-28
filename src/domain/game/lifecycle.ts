import type { EndReason, FinishedGame, Game, RunningGame } from './types';

/** Whether the game is over. */
export const isFinished = (game: Game): game is FinishedGame => game.status === 'finished';

/**
 * Whether the game counts as played: finished after at least one round. One finished before its
 * first round ranks every seat first at 0, so stats and titles leave it out.
 */
export const isPlayed = (game: Game): game is FinishedGame => isFinished(game) && game.rounds.length > 0;

/** The played games (isPlayed), the latest finish first. */
export function playedNewestFirst(games: readonly Game[]): FinishedGame[] {
  return games.filter(isPlayed).sort((a, b) => b.endedAt - a.endedAt);
}

/** The game in play again: a finished one loses its end and its titles. */
export function asRunning(game: Readonly<Game>): RunningGame {
  if (game.status === 'running') return game;
  const { endReason: _reason, endedAt: _endedAt, titles: _titles, ...rest } = game;
  return { ...rest, status: 'running' };
}

/** The game over for `endReason` at `endedAtMs`, its titles left to be given. */
export function finishGame(game: Readonly<Game>, endReason: EndReason, endedAtMs: number): FinishedGame {
  return { ...asRunning(game), status: 'finished', endReason, endedAt: endedAtMs };
}
