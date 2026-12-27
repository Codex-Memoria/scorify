import { playerIdsOf } from '@/domain/game/teams';
import type { PlayerId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';

/**
 * The finished games of each registered player, team members included, from one pass over the
 * history: a list of players then reads each one's stats from their own games only.
 */
export function finishedGamesByPlayer(games: readonly Game[]): ReadonlyMap<PlayerId, readonly Game[]> {
  const byPlayer = new Map<PlayerId, Game[]>();
  for (const game of games) {
    if (game.status !== 'finished') continue;
    for (const playerId of game.participants.flatMap(playerIdsOf)) {
      const own = byPlayer.get(playerId);
      if (own) own.push(game);
      else byPlayer.set(playerId, [game]);
    }
  }
  return byPlayer;
}
