import type { TelemetryTransport } from '@/services/ports';

/** How the app introduces itself. */
export interface TelemetryTransportOptions {
  /** The version shown to people, named in the `User-Agent`. */
  readonly version: string;
}

/** How long the server has to answer: nothing in the app waits for it. */
const TIMEOUT_MS = 5000;

/** Builds the way out to the telemetry server; each request says it is Scorify and nothing about the phone. */
export function createTelemetryTransport({ version }: TelemetryTransportOptions): TelemetryTransport {
  const headers = {
    'Content-Type': 'application/json',
    // Which app sends, to a server that others may share. Public: it keeps robots out and proves nothing (decision 0048).
    'X-Telemetry-Client': 'scorify',
    // The system's own agent would name the phone's version.
    'User-Agent': `Scorify/${version}`,
  };

  return {
    post: async (url, body) => {
      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
      try {
        // A cookie set on the way, by Cloudflare for one, would come back with each request and link them.
        const { ok } = await fetch(url, { method: 'POST', headers, body, credentials: 'omit', signal: timeout.signal });

        return ok ? 'taken' : 'notTaken';
      } catch {
        // Offline, unreachable or too slow: the port says why this is not logged.
        return 'notTaken';
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
