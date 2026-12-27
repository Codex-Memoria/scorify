import type { PlayerId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';
import type { Rarity, TitleId } from './titleCatalog';
import { RARITIES } from './titleCatalog';
import { playerTitle } from './awardTitles';

/** A title in a player's collection, with how many games they earned it in. */
export interface CollectedTitle {
  readonly id: TitleId;
  readonly rarity: Rarity;
  /** Games in which the player earned it. */
  readonly count: number;
}

/** The titles a player has earned across finished games, rarest first, then the most earned. */
export function titleCollection(games: readonly Game[], playerId: PlayerId): CollectedTitle[] {
  const counts = new Map<TitleId, CollectedTitle>();
  for (const game of games) {
    if (game.status !== 'finished') continue;
    const title = playerTitle(game, games, playerId);
    if (!title) continue;
    const entry = counts.get(title.id) ?? { id: title.id, rarity: title.rarity, count: 0 };
    counts.set(title.id, { ...entry, count: entry.count + 1 });
  }
  return [...counts.values()].sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || b.count - a.count);
}
