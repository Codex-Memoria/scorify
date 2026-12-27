import type { AppDatabase, ErrorLog, GameDrafts } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** Deleting what the user entered, all at once. */
export interface ErasureService {
  /**
   * Deletes every player, saved game and game played, every draft kept for the games, and the error log.
   * The settings (theme, language) stay.
   * @throws Error `Error log not cleared` when the log's file cannot be deleted, with the cause.
   */
  eraseAll(): Promise<void>;
}

/** What the erasure service is built from. */
export interface ErasureServiceDeps {
  readonly db: Pick<AppDatabase, 'runInTransaction'>;
  readonly store: AppStore;
  readonly drafts: GameDrafts;
  readonly errorLog: Pick<ErrorLog, 'clear'>;
}

/** Builds the erasure service; the records go in one transaction, before the store shows it. */
export function createErasureService({ db, store, drafts, errorLog }: ErasureServiceDeps): ErasureService {
  return {
    eraseAll: async () => {
      const { games } = store.getState();
      await db.runInTransaction((tx) => tx.deleteAllRecords());
      for (const { id } of games) drafts.clear(id);
      store.getState().hydrate({ players: [], templates: [], games: [] });
      // Last: the screens show the erasure even when the log's file cannot be deleted and this throws.
      errorLog.clear();
    },
  };
}
