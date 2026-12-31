import type { InstalledBuild } from '@/domain/telemetry/errorReport';
import type { RybbitSiteId } from '@/domain/telemetry/rybbitSite';
import type { PhonePlatform } from '@/domain/telemetry/usageEvent';

/** Where what the user agreed to send goes, and the build it comes from. */
export interface TelemetrySetup {
  /** The address the errors and the usage are sent under; null until the server is up: nothing is asked, nothing is sent. */
  readonly url: string | null;
  /** The site of the build's environment. */
  readonly siteId: RybbitSiteId;
  readonly build: InstalledBuild;
  readonly platform: PhonePlatform;
}
