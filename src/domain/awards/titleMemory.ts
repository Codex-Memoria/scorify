import type { PastResult, TitleId } from './titleCatalog';

/**
 * What a registered player's earlier titles do to a title (decision 0023): the one received in the
 * previous game comes back only when no other is left, one received lately is less likely, one never
 * received is more likely and shown as new.
 */

/** How many of the player's newest games count as recent. */
export const RECENT_GAMES = 5;
/** The multiplier for each time the title came in the recent games. */
export const RECENT_FACTOR = 0.25;
/** The multiplier for a title the player never received. */
export const NEVER_FACTOR = 2;

/**
 * Whether title `id` is the one the player received in the newest of their earlier games.
 * @param past - the player's earlier games, newest first; undefined for a guest or a team, which have no memory
 */
export const repeatsLastTitle = (past: readonly PastResult[] | undefined, id: TitleId): boolean => past?.[0]?.title === id;

/**
 * Whether title `id` is new to the player: none of their earlier games gave it.
 * @param past - the player's earlier games, newest first; undefined for a guest or a team, which have no history to be first in
 */
export const isFirstTimeTitle = (past: readonly PastResult[] | undefined, id: TitleId): boolean =>
  past !== undefined && past.every((r) => r.title !== id);

/**
 * The multiplier of title `id` for a player.
 * @param past - the player's earlier games, newest first; undefined for a guest or a team, which have no memory
 */
export function memoryFactor(past: readonly PastResult[] | undefined, id: TitleId): number {
  if (!past) return 1;
  const recent = past.slice(0, RECENT_GAMES).filter((r) => r.title === id).length;
  if (recent > 0) return RECENT_FACTOR ** recent;
  return past.some((r) => r.title === id) ? 1 : NEVER_FACTOR;
}
