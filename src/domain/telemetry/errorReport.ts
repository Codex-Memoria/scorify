import type { LogEntry } from '@/lib/errorLogFormat';

/** The app and the system an error happened on; the phone's model stays out, as it helps to tell people apart. */
export interface InstalledBuild {
  /** The version shown to people. */
  readonly version: string;
  /** The over-the-air update running, or `embedded` for the code the build came with. */
  readonly update: string;
  /** The system and its version, e.g. `android 36`. */
  readonly system: string;
}

/** What the server takes in one request; a longer body is refused. */
const MAX_REPORT_BYTES = 16 * 1024;

/** The body that reports `entry`, without its stack when the whole would be refused: the message alone always fits. */
export function errorReportOf(entry: LogEntry, build: InstalledBuild): string {
  const whole = JSON.stringify({ ...entry, ...build });
  if (new TextEncoder().encode(whole).length <= MAX_REPORT_BYTES) return whole;

  return JSON.stringify({ ...entry, stack: undefined, ...build });
}
