import type { RybbitSiteId } from './rybbitSite';

/** What Rybbit is told of, before it is written its way. */
export interface RybbitEvent {
  readonly type: 'custom_event' | 'error';
  readonly siteId: RybbitSiteId;
  readonly name: string;
  /** Rybbit counts the events that share it as one visitor's. */
  readonly senderId: string;
  readonly properties: Readonly<Record<string, unknown>>;
}

/** The body that tells Rybbit of an event; it refuses a field it does not know and takes the properties as JSON text. */
export function rybbitBodyOf({ type, siteId, name, senderId, properties }: RybbitEvent): string {
  return JSON.stringify({ type, site_id: siteId, event_name: name, anonymous_id: senderId, properties: JSON.stringify(properties) });
}
