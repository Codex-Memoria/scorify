import type { ParticipantId } from '@/domain/game/ids';
import { withRoundLimit, withTarget } from '@/domain/game/newGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';

/** A quick game to 500 points in at most 3 rounds, as the quick rules editor sets them: the trial game the tour has the user finish. */
export const TRIAL_RULES: Rules = withRoundLimit(withTarget(QUICK_RULES, 500), 3);

/**
 * The rounds the trial game starts with, each seat's score in seating order (the user's player, the two registered
 * players, the guest). The totals after them, 270, 250, 230 and 200, keep every seat out of the target's reach and of its warning.
 */
export const TRIAL_ROUNDS: readonly (readonly number[])[] = [
  [110, 150, 90, 120],
  [160, 100, 140, 80],
];

/**
 * A round of the trial game by seat.
 * @param seats - the seats of the game, in seating order.
 * @throws Error when the round has no score for a seat.
 */
export function trialScores(seats: readonly ParticipantId[], round: readonly number[]): Record<ParticipantId, number> {
  return Object.fromEntries(
    seats.map((seat, index) => {
      const score = round[index];
      if (score === undefined) throw new Error(`The trial round has no score for seat ${index + 1}`);
      return [seat, score];
    })
  );
}
