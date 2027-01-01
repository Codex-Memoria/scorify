import type { ImportMode } from '@/domain/backup/backup';
import type { Game, Player } from '@/domain/game/types';
import type { EpochMs } from '@/lib/epoch';
import type { Bands } from './band';
import { bandOf } from './band';
import type { EndUsage, GameUsage, RoundsBand } from './gameUsage';
import { rybbitBodyOf } from './rybbitBody';
import type { RybbitSiteId } from './rybbitSite';

/** How long the user has had Scorify, in days, as a band wide enough to describe many people. */
export type Seniority = '0' | '1-6' | '7-29' | '30-89' | '90-364' | '365+';

/** Which game an event is about: the id of a catalogue game, `quick`, or `custom` for one made by hand, whose name stays on the phone. */
export type GameName = string;

/** What the app tells of its use: never a name typed by the user, a score or an id of theirs (decision 0048). */
export type UsageEvent =
  | { readonly name: 'app_open'; readonly seniority: Seniority; readonly version: string }
  | { readonly name: 'usage_allowed'; readonly seniority: Seniority; readonly from: 'question' | 'settings' }
  | ({ readonly name: 'game_created'; readonly game: GameName } & GameUsage)
  | ({ readonly name: 'game_finished'; readonly game: GameName } & GameUsage & EndUsage)
  /** Deleted before its end; the games left open are those neither finished nor deleted. */
  | { readonly name: 'game_deleted'; readonly game: GameName; readonly rounds: RoundsBand }
  /** Plays on after its end, which counted it finished once already. */
  | { readonly name: 'game_reopened'; readonly game: GameName }
  /** The share sheet was opened; the phone does not say what became of it. */
  | { readonly name: 'result_shared'; readonly game: GameName }
  /** The guide of a catalogue game, from the games list or from a running game, whose rules someone looks up. */
  | { readonly name: 'guide_opened'; readonly game: GameName; readonly from: 'library' | 'game' }
  /** The guide's button to play the game. */
  | { readonly name: 'guide_played'; readonly game: GameName }
  | { readonly name: 'backup_exported' }
  | { readonly name: 'backup_restored'; readonly mode: ImportMode };

/** The kind of phone, without its model nor the version of its system, which help to tell people apart. */
export type PhonePlatform = 'ios' | 'android';

/** What an event is sent under: the site of the build's environment, the kind of phone, and the id of the launch. */
export interface UsageOrigin {
  readonly siteId: RybbitSiteId;
  readonly platform: PhonePlatform;
  readonly launchId: string;
}

const DAY_MS = 86_400_000;

const DAYS: Bands<Seniority> = {
  below: [
    [1, '0'],
    [7, '1-6'],
    [30, '7-29'],
    [90, '30-89'],
    [365, '90-364'],
  ],
  above: '365+',
};

/** The body that tells Rybbit of `event`, linked to the others of the launch. */
export function usagePayloadOf({ name, ...properties }: UsageEvent, { siteId, platform, launchId }: UsageOrigin): string {
  return rybbitBodyOf({ type: 'custom_event', siteId, name, senderId: launchId, properties: { ...properties, platform } });
}

/** How long the user has had Scorify: since their oldest player or game, or since today without any. */
export function seniorityOf(
  { players, games }: { readonly players: readonly Pick<Player, 'createdAt'>[]; readonly games: readonly Pick<Game, 'startedAt'>[] },
  nowMs: EpochMs
): Seniority {
  let firstUseMs = nowMs;
  for (const { createdAt } of players) firstUseMs = Math.min(firstUseMs, createdAt);
  for (const { startedAt } of games) firstUseMs = Math.min(firstUseMs, startedAt);

  return bandOf((nowMs - firstUseMs) / DAY_MS, DAYS);
}
