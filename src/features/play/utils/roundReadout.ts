import { ranking } from '@/domain/game/scoring';
import type { Game, Participant } from '@/domain/game/types';

/** A seat in the readout of a round: its place once that round was played, what it scored then, and its total. */
export interface ReadoutRow {
  readonly participant: Participant;
  /** 1-based; tied totals share a rank. */
  readonly rank: number;
  readonly roundScore: number;
  readonly total: number;
}

/** The seats ranked as they stood after the round at `at` (0-based), best first. */
export function roundReadout(game: Pick<Game, 'participants' | 'rounds' | 'rulesSnapshot'>, at: number): ReadoutRow[] {
  return ranking({ ...game, rounds: game.rounds.slice(0, at + 1) }).map(({ participant, rank, total, lastRound }) => ({
    participant,
    rank,
    roundScore: lastRound ?? 0,
    total,
  }));
}
