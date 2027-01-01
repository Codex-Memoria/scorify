import type { EpochMs } from '@/lib/epoch';
import type { Backup, ParsedBackup } from '@/domain/backup/backup';
import type { GameId, PlayerId, TemplateId } from '@/domain/game/ids';
import type { Game, GameTemplate, Player } from '@/domain/game/types';
import type { LogEntry } from '@/lib/errorLogFormat';
import type { SettingKey, SettingStorage } from '@/lib/settingStorage';

/** The values kept beside the records: whether the demo data was written. */
export type MetaKey = 'seeded';

/** The app's persisted data: src/platform/database.ts on the phone, src/test/memoryDatabase.ts in tests. */
export interface AppDatabase {
  /**
   * Opens the database once, then creates its tables and migrates them; a retry reuses the handle.
   * @throws NewerDatabaseError when a newer version of the app wrote it, before anything is read or written (decision 0034).
   */
  openDatabase(): Promise<void>;
  /** A value of the meta table, null when it was never written. */
  getMeta(key: MetaKey): Promise<string | null>;
  /** Writes a value of the meta table, replacing the one before. */
  setMeta(key: MetaKey, value: string): Promise<void>;
  /** Every saved player; a record that does not decode is left out and logged. */
  loadPlayers(): Promise<Player[]>;
  /** Writes a player, replacing the one with the same id. */
  savePlayer(player: Player): Promise<void>;
  /** Deletes a player; an id that is not saved deletes nothing. */
  deletePlayer(id: PlayerId): Promise<void>;
  /** Every saved game template; a record that does not decode is left out and logged. */
  loadTemplates(): Promise<GameTemplate[]>;
  /** Writes a template, replacing the one with the same id. */
  saveTemplate(template: GameTemplate): Promise<void>;
  /** Deletes a template; an id that is not saved deletes nothing. */
  deleteTemplate(id: TemplateId): Promise<void>;
  /** Every game, running or finished; a record that does not decode is left out and logged. */
  loadGames(): Promise<Game[]>;
  /** How many records the loads have left out since the app started, for the user to be told. */
  skippedRecordCount(): number;
  /** Writes a game, replacing the one with the same id. */
  saveGame(game: Game): Promise<void>;
  /** Deletes a game; an id that is not saved deletes nothing. */
  deleteGame(id: GameId): Promise<void>;
  /** Deletes every player, template and game, the damaged records the loads leave out included; the meta values stay. */
  deleteAllRecords(): Promise<void>;
  /**
   * Runs `task` in one transaction, rolled back if it throws. The task writes through `tx`; a write
   * made through the database meanwhile waits for the transaction to end, so the task must not make one.
   */
  runInTransaction(task: (tx: TransactionWrites) => Promise<void>): Promise<void>;
}

/** The writes a transaction makes, which join it (AppDatabase.runInTransaction). */
export type TransactionWrites = Pick<
  AppDatabase,
  'setMeta' | 'savePlayer' | 'deletePlayer' | 'saveTemplate' | 'deleteTemplate' | 'saveGame' | 'deleteGame' | 'deleteAllRecords'
>;

/** Sample players, games and played games for a development build's first launch. */
export interface DemoData {
  readonly players: readonly Player[];
  readonly templates: readonly GameTemplate[];
  readonly games: readonly Game[];
}

/** The demo data written on a development build's first launch, or null for an install that starts empty. */
export type DemoDataSource = ((nowMs: EpochMs) => DemoData) | null;

/** The error log kept on the phone (src/platform/errorLog.ts), which the user can share. */
export interface ErrorLog {
  /** Adds an entry of `kind`; a failure to write is kept in memory, never thrown. */
  record(kind: LogEntry['kind'], error: unknown): void;
  /** Names the screen open when later entries are recorded. */
  setScreen(route: string): void;
  /** How many entries the log holds. */
  count(): number;
  /** Whether an entry was added since the app started, even if the log was emptied after. */
  hasRecorded(): boolean;
  /** Calls the listener with each entry added from then on, once it is written. */
  onRecorded(listener: (entry: LogEntry) => void): void;
  /**
   * Deletes every entry.
   * @throws Error `Error log not cleared` when the file cannot be deleted, with the cause.
   */
  clear(): void;
  /** Writes a readable copy of the log and opens the share sheet. */
  share(dialogTitle: string): Promise<void>;
}

/** Small settings kept across launches, read synchronously (src/platform/kvStorage.ts); a failure is logged, never thrown. */
export interface KeyValueStorage extends SettingStorage {
  /** Forgets a setting; one left behind by a failure is read again, and overwritten, later. */
  remove(key: SettingKey): void;
}

/** Keeping the screen on (src/platform/screenWake.ts); a phone that refuses is logged, never thrown. */
export interface ScreenWake {
  /** Stops the screen from turning off until `release`. */
  hold(): void;
  /** Lets the screen turn off again. */
  release(): void;
}

/** The phone's vibrations (src/platform/haptics.ts); one the phone refuses is logged, never thrown. */
export interface Haptics {
  /** A light tick, as a choice or a seat changes. */
  selection(): void;
  /** Something done: a round saved, a starter drawn. */
  success(): void;
  /** A key that types on the app's number pad, as a phone's own keyboard makes it felt. */
  key(): void;
}

/** The sound of the phone's keyboard (src/platform/keySound.ts); one the phone refuses is logged, never thrown. */
export interface KeySound {
  /** One key pressed, unless the phone's own settings keep its keyboard quiet. */
  play(): void;
}

/** The drafts kept for a game, whichever its entry sheet, which go with it (src/services/createServices.ts). */
export interface GameDrafts {
  /** Forgets every draft kept for the game. */
  clear(gameId: GameId): void;
}

/** Backup files the user shares out or picks back (src/platform/backupFile.ts). */
export interface BackupFiles {
  /** Writes the backup to a dated file and opens the share sheet; `sharedTooLarge` when `pick` would refuse that file. */
  share(backup: Backup, dialogTitle: string): Promise<'shared' | 'sharedTooLarge'>;
  /** The file the user picks, read back; null when they cancel. */
  pick(): Promise<ParsedBackup | null>;
}

/** A ref to an on-screen view, opaque to services, which only pass it on to the platform that captures it. */
export interface ViewRef {
  readonly current: unknown;
}

/** The app's comings and goings on the phone (src/platform/foreground.ts). */
export interface AppLifecycle {
  /** Calls the listener each time the app comes back to the foreground; returns the unsubscribe. */
  onForeground(listener: () => void): () => void;
}

/** Whether the server took what was sent: it answered so, or it refused, could not be reached or was too slow. */
export type Delivery = 'taken' | 'notTaken';

/** The way out to the telemetry server (src/platform/telemetryTransport.ts). */
export interface TelemetryTransport {
  /** Sends a JSON `body` to `url`, once. Never rejects nor logs: a failure in the error log would be sent in its turn. */
  post(url: string, body: string): Promise<Delivery>;
}

/** Web pages opened outside the app (src/platform/externalLinks.ts). */
export interface ExternalLinks {
  /** Opens `url` in the phone's browser; rejects when nothing on the phone can open it. */
  open(url: string): Promise<void>;
}

/** Shares the picture of an on-screen view (src/platform/shareResult.ts). */
export interface ImageSharing {
  /** Captures `view` as a PNG and opens the share sheet. */
  shareView(view: ViewRef, dialogTitle: string): Promise<void>;
}

/** The phone's mail app and the store's review window (src/platform/feedback.ts). */
export interface FeedbackChannels {
  /** Opens a mailto: URL in the mail app; `noMailApp` when no app on the phone takes it. */
  openMail(url: string): Promise<'opened' | 'noMailApp'>;
  /** The build and the system it runs on, one line each. */
  buildInfo(): readonly string[];
  /** Whether the phone can show the store's review window over the app. */
  canRequestReview(): Promise<boolean>;
  /** Asks the store for its review window; the store decides whether it shows, and never says. */
  requestReview(): Promise<void>;
}
