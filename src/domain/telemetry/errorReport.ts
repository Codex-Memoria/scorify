import type { LogEntry } from '@/lib/errorLogFormat';
import { withoutRecordIds } from '@/lib/newId';
import { rybbitBodyOf } from './rybbitBody';
import type { RybbitSiteId } from './rybbitSite';

/** The app and the system an error happened on; the phone's model stays out, as it helps to tell people apart. */
export interface InstalledBuild {
  /** The version shown to people. */
  readonly version: string;
  /** The over-the-air update running, or `embedded` for the code the build came with. */
  readonly update: string;
  /** The system and its version, e.g. `android 36`. */
  readonly system: string;
}

/** Where a report comes from: the build, and the site that keeps its environment apart. */
export interface ReportOrigin {
  readonly siteId: RybbitSiteId;
  readonly build: InstalledBuild;
}

/** What Rybbit takes of an error's properties, in characters of their JSON text; a longer one is refused. */
const MAX_PROPERTIES = 4096;

/** How many characters of an error a report holds. */
interface ReportCut {
  readonly message: number;
  readonly stack: number;
}

/** The cuts tried in turn: the message as the log bounds it, with the top of the stack, then alone. */
const CUTS: readonly ReportCut[] = [
  { message: 1001, stack: 2500 },
  { message: 1001, stack: 0 },
];

/** Always fits, even when each character takes six once escaped. */
const SHORTEST_CUT: ReportCut = { message: 500, stack: 0 };

/** An error's name, which opens its message. */
const ERROR_NAME = /^(\w+): /;

/**
 * The body that reports `entry` under `reportId`, which no other report nor event carries: nothing links two errors, nor an error
 * to the usage. The ids of the user's records are taken out, for the same reason (decision 0048).
 */
export function errorReportOf(entry: LogEntry, { siteId, build }: ReportOrigin, reportId: string): string {
  const message = withoutRecordIds(entry.message);
  const stack = withoutRecordIds(entry.stack ?? '');
  const propertiesOf = (cut: ReportCut) => ({
    ...entry,
    message: message.slice(0, cut.message),
    stack: stack.slice(0, cut.stack) || undefined,
    ...build,
  });
  const cut = CUTS.find((tried) => JSON.stringify(propertiesOf(tried)).length <= MAX_PROPERTIES) ?? SHORTEST_CUT;
  const name = ERROR_NAME.exec(message)?.[1] ?? entry.kind;

  return rybbitBodyOf({ type: 'error', siteId, name, senderId: reportId, properties: propertiesOf(cut) });
}
