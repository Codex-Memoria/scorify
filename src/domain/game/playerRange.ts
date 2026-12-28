import type { Rules } from './types';

/** The most seats a saved game can ask for. */
export const MAX_PLAYERS = 20;

/** A saved game's seat range. */
export type PlayerRange = Pick<Rules, 'minPlayers' | 'maxPlayers'>;

/** Whether the range can be played: whole numbers with 1 ≤ min ≤ max ≤ MAX_PLAYERS. */
export function isPlayableRange({ minPlayers, maxPlayers }: Readonly<PlayerRange>): boolean {
  return Number.isInteger(minPlayers) && Number.isInteger(maxPlayers) && minPlayers >= 1 && minPlayers <= maxPlayers && maxPlayers <= MAX_PLAYERS;
}

/** The range with one bound moved one seat; a bound stops at the other one and at the limits. */
export function moveBound(range: Readonly<PlayerRange>, bound: keyof PlayerRange, by: -1 | 1): PlayerRange {
  const next = { ...range, [bound]: range[bound] + by };
  return isPlayableRange(next) ? next : { ...range };
}
