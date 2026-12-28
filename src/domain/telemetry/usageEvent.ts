import type { ImportMode } from '@/domain/backup/backup';
import type { Game, Player } from '@/domain/game/types';
import type { EpochMs } from '@/lib/epoch';

/** How long the user has had Scorify, in days, as a band wide enough to describe many people. */
export type Seniority = '0' | '1-6' | '7-29' | '30-89' | '90-364' | '365+';

/** What the app tells of its use: never a name typed by the user, a score or an id of theirs (decision 0048). */
export type UsageEvent =
  | { readonly name: 'app_open'; readonly seniority: Seniority; readonly version: string }
  | { readonly name: 'usage_allowed'; readonly seniority: Seniority; readonly from: 'question' | 'settings' }
  /** `game` is the id of a catalogue game, or `custom`. */
  | { readonly name: 'game_created' | 'game_finished'; readonly game: string }
  | { readonly name: 'backup_exported' }
  | { readonly name: 'backup_restored'; readonly mode: ImportMode };

/** The site the app is in Rybbit. */
const SITE_ID = '1';

const DAY_MS = 86_400_000;

/** Each band with the day it ends before. */
const BANDS: readonly (readonly [endDay: number, band: Seniority])[] = [
  [1, '0'],
  [7, '1-6'],
  [30, '7-29'],
  [90, '30-89'],
  [365, '90-364'],
];

/** The body that tells Rybbit of `event`; it refuses a field it does not know and takes the properties as JSON text. */
export function usagePayloadOf({ name, ...properties }: UsageEvent, launchId: string): string {
  return JSON.stringify({
    type: 'custom_event',
    site_id: SITE_ID,
    event_name: name,
    anonymous_id: launchId,
    properties: JSON.stringify(properties),
  });
}

/** How long the user has had Scorify: since their oldest player or game, or since today without any. */
export function seniorityOf(
  { players, games }: { readonly players: readonly Pick<Player, 'createdAt'>[]; readonly games: readonly Pick<Game, 'startedAt'>[] },
  nowMs: EpochMs
): Seniority {
  let firstUseMs = nowMs;
  for (const { createdAt } of players) firstUseMs = Math.min(firstUseMs, createdAt);
  for (const { startedAt } of games) firstUseMs = Math.min(firstUseMs, startedAt);
  const days = (nowMs - firstUseMs) / DAY_MS;

  return BANDS.find(([endDay]) => days < endDay)?.[1] ?? '365+';
}
