import type { ErrorLog } from '@/services/ports';

/** The error log as views and services use it. */
export interface ErrorsService {
  /** Notes a failure the app recovered from, so it can be shared later. */
  record(error: unknown): void;
  /** Notes an error that kept a screen from rendering. */
  recordCrash(error: unknown): void;
  /** Names the screen open when later errors are noted: a route pattern, never ids. */
  setScreen(route: string): void;
  /** How many entries the log holds. */
  count(): number;
  /**
   * Calls the listener after an entry is added or the log is emptied.
   * @returns what stops the calls.
   */
  onCountChanged(listener: () => void): () => void;
  /**
   * Empties the log.
   * @throws Error `Error log not cleared` when the file cannot be deleted, with the cause.
   */
  clear(): void;
  /** Opens the share sheet with a readable copy of the log. */
  share(dialogTitle: string): Promise<void>;
}

/** What the errors service is built from. */
export interface ErrorsServiceDeps {
  readonly errorLog: ErrorLog;
}

/** Builds the errors service over the phone's error log. */
export function createErrorsService({ errorLog }: ErrorsServiceDeps): ErrorsService {
  const countListeners = new Set<() => void>();
  // Deferred: an entry can be added while React renders (a console.error), when no view may be updated.
  const tellCountChanged = (): void => queueMicrotask(() => countListeners.forEach((listener) => listener()));
  errorLog.onRecorded(tellCountChanged);

  return {
    record: (error) => errorLog.record('error', error),
    recordCrash: (error) => errorLog.record('render', error),
    setScreen: (route) => errorLog.setScreen(route),
    count: () => errorLog.count(),
    onCountChanged: (listener) => {
      countListeners.add(listener);

      return () => {
        countListeners.delete(listener);
      };
    },
    clear: () => {
      errorLog.clear();
      tellCountChanged();
    },
    share: (dialogTitle) => errorLog.share(dialogTitle),
  };
}
