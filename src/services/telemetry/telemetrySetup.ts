import type { InstalledBuild } from '@/domain/telemetry/errorReport';

/** Where what the user agreed to send goes, and the build it comes from. */
export interface TelemetrySetup {
  /** The address the errors and the usage are sent under; null until the server is up: nothing is asked, nothing is sent. */
  readonly url: string | null;
  readonly build: InstalledBuild;
}
