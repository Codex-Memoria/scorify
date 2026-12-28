/** What Rybbit is told of, before it is written its way. */
export interface RybbitEvent {
  readonly type: 'custom_event' | 'error';
  readonly name: string;
  /** Rybbit counts the events that share it as one visitor's. */
  readonly senderId: string;
  readonly properties: Readonly<Record<string, unknown>>;
}

/** The site the app is in Rybbit. */
const SITE_ID = '1';

/** The body that tells Rybbit of an event; it refuses a field it does not know and takes the properties as JSON text. */
export function rybbitBodyOf({ type, name, senderId, properties }: RybbitEvent): string {
  return JSON.stringify({ type, site_id: SITE_ID, event_name: name, anonymous_id: senderId, properties: JSON.stringify(properties) });
}
