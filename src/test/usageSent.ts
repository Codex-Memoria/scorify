import { SEND_USAGE } from '@/domain/preferences';
import type { TestApp } from './testApp';

/** The server a test app sends to once `allowUsage` gave it one. */
const TELEMETRY_SERVER = 'https://telemetry.test';

/** Gives `app` a server to send to, and the user's yes to the usage. */
export function allowUsage(app: TestApp): void {
  app.telemetrySetup.url = TELEMETRY_SERVER;
  app.store.getState().setPreference(SEND_USAGE.key, 'on');
}

/** The usage events `app` sent: each name with its properties. */
export function usageSent({ transport }: TestApp): readonly (readonly [name: unknown, properties: unknown])[] {
  return transport.posts
    .filter(({ url }) => url === `${TELEMETRY_SERVER}/usage`)
    .map(({ body }) => [body.event_name, JSON.parse(String(body.properties)) as unknown]);
}
