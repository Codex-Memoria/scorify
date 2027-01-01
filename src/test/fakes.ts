import type { LogEntry } from '@/lib/errorLogFormat';
import { describeError } from '@/lib/errorLogFormat';
import type { Backup, ParsedBackup } from '@/domain/backup/backup';
import type {
  AppLifecycle,
  BackupFiles,
  ErrorLog,
  ExternalLinks,
  FeedbackChannels,
  Haptics,
  KeySound,
  ImageSharing,
  KeyValueStorage,
  ScreenWake,
  TelemetryTransport,
} from '@/services/ports';

/** An error log in memory: its entries, the screen they name, and the titles it was shared under. */
export interface MemoryErrorLog extends ErrorLog {
  readonly entries: { kind: LogEntry['kind']; error: unknown; screen?: string }[];
  readonly shared: string[];
}

/** An empty error log in memory. */
export function createMemoryErrorLog(): MemoryErrorLog {
  const entries: MemoryErrorLog['entries'] = [];
  const shared: string[] = [];
  let screen: string | undefined;
  let hasRecorded = false;
  const listeners: ((entry: LogEntry) => void)[] = [];
  return {
    entries,
    shared,
    record: (kind, error) => {
      hasRecorded = true;
      const shown = screen === undefined ? {} : { screen };
      entries.push({ kind, error, ...shown });
      listeners.forEach((listener) => listener({ at: '2026-09-21T10:00:00.000Z', kind, ...shown, ...describeError(error) }));
    },
    setScreen: (route) => {
      screen = route;
    },
    count: () => entries.length,
    hasRecorded: () => hasRecorded,
    onRecorded: (listener) => {
      listeners.push(listener);
    },
    clear: () => {
      entries.length = 0;
    },
    share: async (dialogTitle) => {
      shared.push(dialogTitle);
    },
  };
}

/** A screen wake that only remembers whether it is held. */
export interface MemoryScreenWake extends ScreenWake {
  readonly state: { held: boolean };
}

/** A screen wake that starts released, as the phone does. */
export function createMemoryScreenWake(): MemoryScreenWake {
  const state: MemoryScreenWake['state'] = { held: false };
  return {
    state,
    hold: () => {
      state.held = true;
    },
    release: () => {
      state.held = false;
    },
  };
}

/** Vibrations that only remember which ones were felt. */
export interface MemoryHaptics extends Haptics {
  readonly felt: (keyof Haptics)[];
}

/** The sounds of the number pad's keys, counted. */
export interface MemoryKeySound extends KeySound {
  readonly heard: () => number;
}

/** Key sounds with none heard. */
export function createMemoryKeySound(): MemoryKeySound {
  let count = 0;

  return {
    heard: () => count,
    play: () => {
      count += 1;
    },
  };
}

/** Vibrations with none felt. */
export function createMemoryHaptics(): MemoryHaptics {
  const felt: MemoryHaptics['felt'] = [];
  return {
    felt,
    selection: () => {
      felt.push('selection');
    },
    success: () => {
      felt.push('success');
    },
    key: () => {
      felt.push('key');
    },
  };
}

/** The app's comings and goings, which a test plays by hand. */
export interface MemoryLifecycle extends AppLifecycle {
  /** Brings the app back to the foreground. */
  comeBack(): void;
}

/** An app that stays in the foreground until a test sends it away and back. */
export function createMemoryLifecycle(): MemoryLifecycle {
  const listeners = new Set<() => void>();
  return {
    onForeground: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    comeBack: () => listeners.forEach((listener) => listener()),
  };
}

/** Web pages that open nothing: those opened, and whether the phone refuses the next. */
export interface MemoryLinks extends ExternalLinks {
  readonly opened: string[];
  readonly state: { refuses: boolean };
}

/** Links that open nothing, or refuse to when a test says so. */
export function createMemoryLinks(): MemoryLinks {
  const opened: string[] = [];
  const state = { refuses: false };
  return {
    opened,
    state,
    open: async (url) => {
      if (state.refuses) throw new Error('no browser');
      opened.push(url);
    },
  };
}

/** Image sharing that only remembers the dialog titles it was asked to open. */
export interface MemorySharing extends ImageSharing {
  readonly shared: string[];
}

/** Image sharing that opens no sheet. */
export function createMemorySharing(): MemorySharing {
  const shared: string[] = [];
  return {
    shared,
    shareView: async (_view, dialogTitle) => {
      shared.push(dialogTitle);
    },
  };
}

/** Backup files in memory: the backups shared, and what the next pick returns. */
export interface MemoryBackupFiles extends BackupFiles {
  readonly shared: Backup[];
  /** What the next share says of the file; `shared` at first. */
  shareResult: 'shared' | 'sharedTooLarge';
  /** What the user picks next; null stands for a cancelled picker. */
  next: ParsedBackup | null;
}

/** Backup files where nothing was shared and the picker is cancelled. */
export function createMemoryBackupFiles(): MemoryBackupFiles {
  const files: MemoryBackupFiles = {
    shared: [],
    shareResult: 'shared',
    next: null,
    share: async (backup) => {
      files.shared.push(backup);

      return files.shareResult;
    },
    pick: async () => files.next,
  };
  return files;
}

/** A telemetry server in memory: what it was sent, and whether it takes it. */
export interface MemoryTelemetry extends TelemetryTransport {
  readonly posts: { readonly url: string; readonly body: Readonly<Record<string, unknown>> }[];
  readonly state: { takes: boolean };
}

/** A telemetry server that takes everything until a test says otherwise. */
export function createMemoryTelemetry(): MemoryTelemetry {
  const posts: MemoryTelemetry['posts'] = [];
  const state = { takes: true };
  return {
    posts,
    state,
    post: async (url, body) => {
      posts.push({ url, body: JSON.parse(body) as Record<string, unknown> });
      return state.takes ? 'taken' : 'notTaken';
    },
  };
}

/** A phone's mail app in memory: the mails opened, decoded. */
export interface MemoryFeedback extends FeedbackChannels {
  readonly mails: string[];
  /** How many times the store's review window was asked for. */
  readonly reviews: { requested: number };
  /** Set by hand for a phone with no mail app. */
  openMail: FeedbackChannels['openMail'];
}

/** A phone with a mail app and the store's review window. */
export function createMemoryFeedback(): MemoryFeedback {
  const mails: string[] = [];
  const reviews = { requested: 0 };

  return {
    mails,
    reviews,
    openMail: async (url) => {
      mails.push(decodeURIComponent(url));

      return 'opened';
    },
    buildInfo: () => ['Scorify 1.0.0', 'android 34'],
    canRequestReview: async () => true,
    requestReview: async () => {
      reviews.requested += 1;
    },
  };
}

/** Settings storage in memory, its values open to tests. */
export interface MemoryStorage extends KeyValueStorage {
  readonly values: Map<string, string>;
}

/** Settings storage holding `stored`; empty by default, as on a first launch. */
export function createMemoryStorage(stored: Readonly<Record<string, string>> = {}): MemoryStorage {
  const values = new Map(Object.entries(stored));
  return {
    values,
    get: (key) => values.get(key) ?? null,
    set: (key, value) => {
      values.set(key, value);
    },
    remove: (key) => {
      values.delete(key);
    },
  };
}
