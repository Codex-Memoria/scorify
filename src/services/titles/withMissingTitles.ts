import { backfillTitles } from '@/domain/awards/awardTitles';
import type { GameId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';

/** How many games are given titles in a row: about a millisecond each on a computer, several on a phone. */
const GAMES_PER_TURN = 5;

/**
 * `games` in the same order, the finished ones that had no titles given theirs. The screen takes its turn every
 * `GAMES_PER_TURN` games given titles, so a long history does not freeze it; the data may change meanwhile.
 */
export async function withMissingTitles(games: readonly Game[]): Promise<readonly Game[]> {
  const settled = new Map<GameId, Game>();
  for (const game of backfillTitles(games)) {
    settled.set(game.id, game);
    if (settled.size % GAMES_PER_TURN === 0) await screenTurn();
  }

  return games.map((game) => settled.get(game.id) ?? game);
}

/** Resolves once the taps and frames waiting have been handled. */
function screenTurn(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
