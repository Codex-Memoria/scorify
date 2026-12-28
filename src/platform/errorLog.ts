import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { ErrorDescription, LogEntry } from '@/lib/errorLogFormat';
import { withContext } from '@/lib/errorContext';
import { appendEntry, describeConsole, describeError, formatLog, isFileOversized, newestEntries, parseLog, serializeLog } from '@/lib/errorLogFormat';
import type { ErrorLog } from '@/services/ports';
import { buildInfo } from './buildInfo';
import { deleteSharedCopies } from './cacheFiles';

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
interface ErrorUtilsLike {
  getGlobalHandler: () => GlobalHandler;
  setGlobalHandler: (handler: GlobalHandler) => void;
}
interface HermesLike {
  enablePromiseRejectionTracker?: (options: { allRejections: boolean; onUnhandled: (id: number, error: unknown) => void }) => void;
}

/** The phone's error log, which also catches what nothing else handles once installed. */
export interface PhoneErrorLog extends ErrorLog {
  /**
   * Hooks uncaught errors, unhandled promise rejections (release builds; development leaves them to
   * LogBox) and console.error. Safe to call twice.
   */
  install(): void;
}

/** The name the log is shared under, dated by the share. */
const SHARED_LOG = /^scorify-errors-\d{4}-\d{2}-\d{2}\.txt$/;

/**
 * Keeps the app's JavaScript errors in a file on the phone so they can be shared after the fact.
 * Writes are synchronous so a crash is on disk before the app goes down; each entry is appended, and
 * the file is rewritten only to trim it or to repair it. Native crashes are not
 * seen here. The app makes one, in the composition root: the file and the global handlers are shared.
 */
export function createErrorLog(): PhoneErrorLog {
  let entries: LogEntry[] | null = null;
  let screen: string | undefined;
  let installed = false;
  let hasRecorded = false;
  /** Set when the file could not be read: it is then never written, so what it holds stays on disk. */
  let unreadable = false;
  /** Set once a write failed, so the reason is noted once, not after every entry. */
  let writeFailed = false;
  /** How many entries the file holds, which can be more than the log keeps in memory. */
  let storedLines = 0;
  /** Set when the file may differ from the entries (damaged lines, no final line break, a failed write): the next write replaces it whole. */
  let mustRewrite = false;
  const listeners: ((entry: LogEntry) => void)[] = [];

  const entryOf = (kind: LogEntry['kind'], detail: ErrorDescription): LogEntry => ({
    at: new Date().toISOString(),
    kind,
    ...(screen === undefined ? {} : { screen }),
    ...detail,
  });

  function load(): LogEntry[] {
    if (entries) return entries;
    try {
      const file = logFile();
      const text = file.exists ? file.textSync() : '';
      const { entries: stored, skipped } = parseLog(text);
      const kept = newestEntries(stored);
      storedLines = stored.length;
      // An entry appended after a last line cut short would be lost with it.
      mustRewrite = skipped > 0 || (text !== '' && !text.endsWith('\n'));
      entries = skipped ? appendEntry(kept, entryOf('error', describeError(new Error(`${skipped} log lines unreadable, skipped`)))) : kept;
    } catch (e) {
      unreadable = true;
      entries = [entryOf('error', describeError(new Error('Error log unreadable, kept in memory until the app closes', { cause: e })))];
    }
    return entries;
  }

  // Logging must never be what breaks the app: a failed write keeps the entries in memory, and says why.
  function save(added: LogEntry, all: readonly LogEntry[]): void {
    if (unreadable) return;
    try {
      const file = logFile();
      if (!file.exists) file.create();
      // Synchronous: the app may stop right after a fatal error, and the catch below must see a failure.
      if (mustRewrite || isFileOversized(storedLines + 1)) {
        file.writeSync(serializeLog(all));
        storedLines = all.length;
        mustRewrite = false;
      } else {
        file.writeSync(serializeLog([added]), { append: true });
        storedLines += 1;
      }
    } catch (e) {
      // A failed write may have left a line cut: the next one replaces the file.
      mustRewrite = true;
      if (writeFailed) return;
      writeFailed = true;
      entries = appendEntry(all, entryOf('error', describeError(new Error('Error log not written to disk', { cause: e }))));
    }
  }

  function log(kind: LogEntry['kind'], detail: ErrorDescription): void {
    hasRecorded = true;
    const entry = entryOf(kind, detail);
    entries = appendEntry(load(), entry);
    save(entry, entries);
    listeners.forEach((listener) => listener(entry));
  }

  const record = (kind: LogEntry['kind'], value: unknown): void => log(kind, describeError(value));

  return {
    record,
    setScreen(route) {
      screen = route;
    },
    count: () => load().length,
    hasRecorded: () => hasRecorded,
    onRecorded(listener) {
      listeners.push(listener);
    },
    clear() {
      try {
        const file = logFile();
        if (file.exists) file.delete();
      } catch (e) {
        throw new Error('Error log not cleared', { cause: e });
      }
      entries = [];
      storedLines = 0;
      mustRewrite = false;
      unreadable = false;
    },
    share: (dialogTitle) =>
      withContext('Sharing the error log', async () => {
        deleteSharedCopies(SHARED_LOG, { record });
        const file = new File(Paths.cache, `scorify-errors-${new Date().toISOString().slice(0, 10)}.txt`);
        file.create();
        await file.write(formatLog(load(), header()));
        await Sharing.shareAsync(file.uri, { mimeType: 'text/plain', dialogTitle, UTI: 'public.plain-text' });
      }),
    install() {
      if (installed) return;
      installed = true;
      hookGlobals(record, log);
    },
  };
}

function hookGlobals(record: ErrorLog['record'], log: (kind: LogEntry['kind'], detail: ErrorDescription) => void): void {
  // React Native types both as always present and HermesInternal without its tracker; Jest has neither.
  const g = globalThis as { ErrorUtils?: ErrorUtilsLike; HermesInternal?: HermesLike };

  const previous = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((error, isFatal) => {
    record(isFatal ? 'fatal' : 'error', error);
    previous?.(error, isFatal);
  });

  // In development React Native already tracks rejections to show them in LogBox; leave it that way.
  if (!__DEV__) {
    g.HermesInternal?.enablePromiseRejectionTracker?.({ allRejections: true, onUnhandled: (_id, error) => record('promise', error) });
  }

  const original = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    log('console', describeConsole(args));
    original(...args);
  };
}

function header() {
  return [...buildInfo(), `Shared: ${new Date().toISOString()}`].join('\n');
}

/** The log's file, one JSON entry per line, in the app's documents. */
function logFile(): File {
  return new File(Paths.document, 'error-log.jsonl');
}
