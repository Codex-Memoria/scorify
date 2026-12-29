import { decodeKeptErrors } from '@/domain/decode/decodeKeptErrors';
import { preferenceValue, SEND_ERRORS } from '@/domain/preferences';
import { errorReportOf } from '@/domain/telemetry/errorReport';
import type { LogEntry } from '@/lib/errorLogFormat';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { ErrorLog, KeyValueStorage, TelemetryTransport } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';
import type { AppStore } from '@/store/store';
import type { TelemetrySetup } from './telemetrySetup';

/** Sends the errors the log takes, once the user agreed (decision 0048). */
export interface ErrorReporter {
  /** Sends again, one last time, the errors the launch before could not; run at launch, once the preferences are loaded. */
  sendKept(): void;
  /** Forgets the errors kept to be sent again. */
  forget(): void;
}

/** What the error reporter is built from. */
export interface ErrorReporterDeps {
  readonly telemetrySetup: TelemetrySetup;
  readonly errorLog: Pick<ErrorLog, 'onRecorded'>;
  readonly errors: Pick<ErrorsService, 'record'>;
  readonly storage: KeyValueStorage;
  readonly store: AppStore;
  readonly transport: TelemetryTransport;
  readonly newId: () => string;
}

/** Where the reports to send again are stored. */
const KEPT_KEY = 'keptErrors';

/** Only the newest are kept: the last error before a crash is the one that explains it. */
const MAX_KEPT = 5;

/** What one launch may send, below what the server takes at once: an error in a loop must not send for as long as it runs. */
const MAX_SENT = 10;

/** Builds the error reporter, which listens to the error log from then on. */
export function createErrorReporter({ telemetrySetup, errorLog, errors, storage, store, transport, newId }: ErrorReporterDeps): ErrorReporter {
  let kept: readonly string[] = [];
  let sent = 0;
  let hasSentKept = false;
  /** Set while the storage is used: a failure there is logged, and reporting it would use the storage again. */
  let isStoring = false;
  const seen = new Set<string>();

  const isAllowed = (): boolean => preferenceValue(SEND_ERRORS, store.getState().preferences[SEND_ERRORS.key]) === 'on';

  const withStorage = <T>(task: () => T): T => {
    isStoring = true;
    try {
      return task();
    } finally {
      isStoring = false;
    }
  };

  const keep = (reports: readonly string[]): void => {
    kept = reports;
    withStorage(() => (reports.length === 0 ? storage.remove(KEPT_KEY) : storage.set(KEPT_KEY, JSON.stringify(reports))));
  };

  const send = async (url: string, report: string): Promise<void> => {
    sent += 1;
    const delivery = await transport.post(`${url}/errors`, report);
    if (delivery === 'taken' && kept.includes(report)) keep(kept.filter((other) => other !== report));
  };

  const reportEntry = (entry: LogEntry): void => {
    const { url } = telemetrySetup;
    const signature = `${entry.message}\n${entry.stack ?? ''}`;
    if (url === null || isStoring || sent >= MAX_SENT || seen.has(signature) || !isAllowed()) return;
    seen.add(signature);
    const report = errorReportOf(entry, telemetrySetup, newId());
    // Before it is sent: a fatal error stops the app before the server answers.
    keep([...kept, report].slice(-MAX_KEPT));
    void send(url, report);
  };

  errorLog.onRecorded(reportEntry);

  return {
    sendKept: () => {
      // A start that failed runs again: the errors of this launch wait for the next one.
      if (hasSentKept) return;
      hasSentKept = true;
      const { url } = telemetrySetup;
      if (url === null || !isAllowed()) return;
      const reports = withStorage(() => readStoredRecord({ storage, errors }, KEPT_KEY, 'Error reports', decodeKeptErrors)) ?? [];
      // Before they are sent: whatever happens to them, they are not sent a third time.
      if (reports.length > 0) keep([]);
      for (const report of reports) void send(url, report);
    },
    forget: () => keep([]),
  };
}
