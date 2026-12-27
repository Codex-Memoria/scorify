import type { ParticipantId } from '@/domain/game/ids';
import type { MolkkyState } from './molkky';

/** What the pins down so far would do: nothing yet, win at exactly the target, go over it, or fall short. */
export type MolkkyThrowOutcome = 'none' | 'win' | 'over' | 'short';

/** The throw being entered: `points` from `pinsDown` pins, added to a score of `before` and played to `target`. */
export interface PendingThrow {
  readonly before: number;
  readonly points: number;
  readonly pinsDown: number;
  readonly target: number;
}

/** What the pending throw would do. */
export function molkkyThrowOutcome({ before, points, pinsDown, target }: Readonly<PendingThrow>): MolkkyThrowOutcome {
  if (pinsDown === 0) return 'none';
  const raw = before + points;
  if (raw === target) return 'win';
  return raw > target ? 'over' : 'short';
}

/** Where a player stands on the throw sheet: out after three misses, the winner, throwing, or waiting. */
export type MolkkyStanding = 'out' | 'won' | 'throwing' | 'waiting';

/** Where a player stands in `state`; once someone has won, every other player still in is waiting. */
export function molkkyStanding(state: MolkkyState, playerId: ParticipantId): MolkkyStanding {
  if (state.out.includes(playerId)) return 'out';
  if (state.winnerId === playerId) return 'won';
  return !state.winnerId && state.turnId === playerId ? 'throwing' : 'waiting';
}
