import type { Game } from './types';

/** What says which game was played: its template, its catalogue entry and its name. */
type PlayedGame = Pick<Game, 'templateId' | 'catalogId' | 'name'>;

/**
 * Which game a game is, as a Map and list key: its catalogue entry when it has one, `quick` for a quick
 * game, whose name follows the language of the day, its name otherwise (decision 0032). Each origin has its
 * own prefix, so a hand-made game named `belote` is not the entry `belote`.
 */
export function playedGameKey(game: Readonly<PlayedGame>): string {
  if (game.catalogId !== undefined) return `catalog:${game.catalogId}`;

  return game.templateId === null ? 'quick' : `name:${game.name}`;
}

/** Whether one of `games` was the same game as `played`; its template counts too, as it may have been renamed. */
export function isPlayedAmong(games: readonly PlayedGame[], played: Readonly<PlayedGame>): boolean {
  const key = playedGameKey(played);

  return games.some((game) => playedGameKey(game) === key || (played.templateId !== null && game.templateId === played.templateId));
}
