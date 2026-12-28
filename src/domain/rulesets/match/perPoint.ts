import type { ParticipantId } from '@/domain/game/ids';

/**
 * A game counted as its points go in, for any table of two seats or more: presses on a seat wait for its check, which
 * saves them as one round, so the rounds tell when each seat passed or caught up with another. Pure functions.
 */

/** The target a game counted point by point asks for, in presses: from a short game to a long one, and the usual one. */
export const PER_POINT_TARGETS = { min: 5, max: 26, preset: 10 } as const;

/** The points one press can be worth. */
export const PER_POINT_STEPS = [1, 5, 10] as const;

/** The tables a game counted point by point takes: a point is a duel, and six cards fit a phone. */
export const PER_POINT_SEATS = { min: 2, max: 6 } as const;

/** The presses waiting for a check, on one seat at a time: more points come off than go in when negative, never 0. */
export interface WaitingPresses {
  readonly seat: ParticipantId;
  readonly presses: number;
}

/** What waits on `seat` once `presses` more are made there, or fewer when negative; nothing once they cancel out. */
export function withPresses(waiting: WaitingPresses | undefined, seat: ParticipantId, presses: number): WaitingPresses | undefined {
  const after = pressesOn(waiting, seat) + presses;

  return after === 0 ? undefined : { seat, presses: after };
}

/** The presses waiting on `seat`, 0 when they wait on another. */
export function pressesOn(waiting: WaitingPresses | undefined, seat: ParticipantId): number {
  return waiting?.seat === seat ? waiting.presses : 0;
}
