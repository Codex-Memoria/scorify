import type { Backup, BackupData, ImportMode, ParsedBackup } from '@/domain/backup/backup';
import { applyBackup, changedItems, createBackup, dataInconsistency } from '@/domain/backup/backup';
import { withMissingTitles } from '@/services/titles/withMissingTitles';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { UsageReporter } from '@/services/telemetry/createUsageReporter';
import type { AppDatabase, BackupFiles, GameDrafts } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** Backup files: everything the app holds, written out and read back. */
export interface BackupService {
  /** Everything a backup file holds. */
  create(): Backup;
  /** Writes everything to a backup file and opens the share sheet; `sharedTooLarge` when `pick` would refuse that file. */
  share(dialogTitle: string): Promise<'shared' | 'sharedTooLarge'>;
  /** The backup file the user picks, read back; null when they cancel. A damaged file is logged with the field at fault. */
  pick(): Promise<ParsedBackup | null>;
  /** Writes a backup's data to the phone, replacing or merging with what is there, and forgets the drafts of the games it drops; returns how many games it then holds. */
  restore(backup: Backup, mode: ImportMode): Promise<number>;
}

/** What the backup service is built from. */
export interface BackupServiceDeps {
  readonly db: AppDatabase;
  readonly backupFiles: BackupFiles;
  readonly store: AppStore;
  readonly drafts: GameDrafts;
  readonly errors: Pick<ErrorsService, 'record'>;
  readonly usage: Pick<UsageReporter, 'report'>;
  readonly nowMs: () => number;
}

/** The ids an import keeps, by kind. */
type KeptIds = Readonly<Record<'players' | 'templates' | 'games', ReadonlySet<string>>>;

/** Builds the backup service; an import is written in one transaction before the store shows it. */
export function createBackupService({ db, backupFiles, store, drafts, errors, usage, nowMs }: BackupServiceDeps): BackupService {
  /** Turns the database from `current` into `next`, deleting what `keep` lacks and writing only what changed. */
  const writeChanges = (current: Readonly<BackupData>, next: Readonly<BackupData>, keep: KeptIds): Promise<void> =>
    db.runInTransaction(async (tx) => {
      for (const p of current.players) if (!keep.players.has(p.id)) await tx.deletePlayer(p.id);
      for (const t of current.templates) if (!keep.templates.has(t.id)) await tx.deleteTemplate(t.id);
      for (const g of current.games) if (!keep.games.has(g.id)) await tx.deleteGame(g.id);
      for (const p of changedItems(next.players, current.players)) await tx.savePlayer(p);
      for (const t of changedItems(next.templates, current.templates)) await tx.saveTemplate(t);
      for (const g of changedItems(next.games, current.games)) await tx.saveGame(g);
    });

  /**
   * What the phone holds and what the import makes of it, titles included. Titles give the screen its turn, and a game
   * saved meanwhile would be written over: the import starts again from the data as it then is.
   */
  const importInto = async (backup: Backup, mode: ImportMode): Promise<{ readonly current: BackupData; readonly next: BackupData }> => {
    const current = store.getState();
    const merged = applyBackup(current, backup, mode);
    const next = { ...merged, games: await withMissingTitles(merged.games) };

    return holdsSameData(store.getState(), current) ? { current, next } : importInto(backup, mode);
  };

  const create = (): Backup => {
    const { players, templates, games } = store.getState();
    return createBackup({ players, templates, games }, nowMs());
  };

  return {
    create,
    share: async (dialogTitle) => {
      const result = await backupFiles.share(create(), dialogTitle);
      usage.report({ name: 'backup_exported' });

      return result;
    },
    pick: async () => {
      const picked = await backupFiles.pick();
      // The user is told the file is damaged; the log keeps which record and field, for a bug report.
      if (picked?.ok === false && picked.error === 'invalid') errors.record(new Error('Backup file refused', { cause: picked.cause }));
      return picked;
    },

    restore: async (backup, mode) => {
      // Titles before writing, so the whole import, titles included, is one transaction.
      const { current, next } = await importInto(backup, mode);
      // The merge keeps the invariants a file is checked for; a breach is a bug, refused before any write.
      const inconsistent = dataInconsistency(next);
      if (inconsistent) throw new Error(`Backup ${mode} refused`, { cause: inconsistent });
      const keep = idsOf(next);
      await writeChanges(current, next, keep);
      store.getState().hydrate(next);
      // After the commit and the store, so a draft that fails to clear leaves neither stale.
      for (const g of current.games) if (!keep.games.has(g.id)) drafts.clear(g.id);
      usage.report({ name: 'backup_restored', mode });

      return next.games.length;
    },
  };
}

/** Whether the store holds the very records it held as `before`: it replaces a list at each change. */
function holdsSameData(now: Readonly<BackupData>, before: Readonly<BackupData>): boolean {
  return now.players === before.players && now.templates === before.templates && now.games === before.games;
}

/** Ids of everything `data` holds, by kind. */
function idsOf({ players, templates, games }: Readonly<BackupData>): KeptIds {
  return {
    players: new Set(players.map((p) => p.id)),
    templates: new Set(templates.map((t) => t.id)),
    games: new Set(games.map((g) => g.id)),
  };
}
