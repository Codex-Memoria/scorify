import type { AppLifecycle, ExternalLinks, Haptics, ImageSharing, KeySound, ScreenWake } from './ports';

/**
 * What the phone offers the views as is, with no business rule to apply (decision 0008): passed beside
 * the services, which hold the use cases.
 */
export interface Device {
  /** The current time, in milliseconds since the epoch: the clock screens date things by. */
  nowMs(): number;
  /** A number in [0, 1), for the draws the user sees (who starts, heads or tails). */
  random(): number;
  /** The vibrations that answer a tap or mark something done. */
  readonly haptics: Haptics;
  /** What the keys of the app's number pad sound like. */
  readonly keySound: KeySound;
  /** Keeps the screen on while a game is played. */
  readonly screen: ScreenWake;
  /** The app's returns to the foreground, when the time may have moved a lot. */
  readonly lifecycle: AppLifecycle;
  /** Web pages such as a game's official rules. */
  readonly links: ExternalLinks;
  /** The share sheet, with the picture of a view such as a game's result card. */
  readonly sharing: ImageSharing;
  /** The version shown to people, with a suffix on prerelease builds. */
  readonly version: string;
}
