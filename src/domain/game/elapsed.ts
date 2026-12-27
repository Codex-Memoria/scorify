import type { EpochMs } from '@/lib/epoch';

const MINUTE_MS = 60_000;

/** Whole minutes a game has been going since `startedAtMs`; never negative when the clock stepped back. */
export function elapsedMinutes(startedAtMs: EpochMs, nowMs: EpochMs): number {
  return Math.max(0, Math.floor((nowMs - startedAtMs) / MINUTE_MS));
}
