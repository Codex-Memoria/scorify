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

/** The titles a player received, read from their history once for every title a seat may draw. */
export interface TitleMemory {
  /** The title of each of the player's `RECENT_GAMES` newest games, newest first, undefined for a game that gave none. */
  readonly recent: readonly (TitleId | undefined)[];
  /** Every title the player ever received. */
  readonly received: ReadonlySet<TitleId>;
}

/**
 * What a player remembers of their titles, undefined for a guest or a team, which have no memory.
 * @param past - the player's earlier games, newest first; undefined for a guest or a team
 */
export function titleMemoryOf(past: readonly PastResult[] | undefined): TitleMemory | undefined {
  if (!past) return undefined;
  const received = new Set<TitleId>();
  for (const { title } of past) if (title !== undefined) received.add(title);

  return { recent: past.slice(0, RECENT_GAMES).map(({ title }) => title), received };
}

/** Whether title `id` is the one the player received in the newest of their earlier games. */
export const repeatsLastTitle = (memory: TitleMemory | undefined, id: TitleId): boolean => memory?.recent[0] === id;

/** Whether title `id` is new to the player: none of their earlier games gave it. */
export const isFirstTimeTitle = (memory: TitleMemory | undefined, id: TitleId): boolean => memory !== undefined && !memory.received.has(id);

/** The multiplier of title `id` for a player. */
export function memoryFactor(memory: TitleMemory | undefined, id: TitleId): number {
  if (!memory) return 1;
  const times = memory.recent.filter((title) => title === id).length;
  if (times > 0) return RECENT_FACTOR ** times;

  return memory.received.has(id) ? 1 : NEVER_FACTOR;
}
