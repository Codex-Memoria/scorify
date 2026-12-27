import { withMissingTitles } from '@/services/titles/withMissingTitles';
import type { Game } from '@/domain/game/types';
import type { AppDatabase } from '@/services/ports';

/** Every game, the finished ones that have no titles (the demonstration data's) given theirs; the changed games are saved in one transaction. */
export async function saveBackfilledTitles(db: Pick<AppDatabase, 'runInTransaction'>, games: readonly Game[]): Promise<readonly Game[]> {
  const next = await withMissingTitles(games);
  const settled = next.filter((g, i) => g !== games[i]);
  if (settled.length > 0) {
    await db.runInTransaction(async (tx) => {
      for (const g of settled) await tx.saveGame(g);
    });
  }
  return next;
}
