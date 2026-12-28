import type { PlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';

/** The id of the player that `after` holds and `before` did not, none when the registry gained no one. */
export function createdPlayerId(before: readonly Player[], after: readonly Player[]): PlayerId | undefined {
  const known = new Set(before.map((player) => player.id));
  return after.find((player) => !known.has(player.id))?.id;
}
