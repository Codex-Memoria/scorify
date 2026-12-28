import { buildTimeline, rankAt, scoresOf, sum } from '@/domain/awards/timeline';
import type { TimelineGame } from '@/domain/awards/timeline';
import type { ParticipantId } from '@/domain/game/ids';
import { ranking } from '@/domain/game/scoring';
import { longestRun } from '@/lib/list';

/** The best, worst and mean round score of a seat, `best` and `worst` following the game's win condition (Skyjo: the lowest is best). */
export interface RoundScoreFigures {
  readonly best: number;
  readonly worst: number;
  /** The mean of the round scores, not rounded. */
  readonly average: number;
}

/** A seat's game, seen round by round; `scores` is absent for a game without rounds. */
export interface SeatGameDetail {
  readonly rounds: number;
  /** Rounds after which the seat stood first, a tie for first counting for each seat tied. */
  readonly roundsInLead: number;
  /** The most rounds in a row after which the seat stood first. */
  readonly longestLeadStreak: number;
  /** Points between the seat's total and the first place's, 0 for every seat ranked first. */
  readonly gapToFirst: number;
  readonly scores: RoundScoreFigures | undefined;
}

/**
 * Seat `seatId`'s figures over `game`, with the ranking's own rules: the win condition decides who
 * stands first, a team is one seat, a missing score counts 0. Throws for a seat the game does not have.
 */
export function seatGameDetail(game: TimelineGame, seatId: ParticipantId): SeatGameDetail {
  const timeline = buildTimeline(game);
  const rows = ranking(game);
  const row = rows.find((r) => r.participant.id === seatId);
  const first = rows[0];
  if (!row || !first) throw new Error(`Seat ${seatId} is not in the game`);
  const inLead = game.rounds.map((_, round) => rankAt(timeline, round, seatId) === 1);
  return {
    rounds: timeline.rounds,
    roundsInLead: inLead.filter(Boolean).length,
    longestLeadStreak: longestRun(inLead),
    gapToFirst: Math.abs(row.total - first.total),
    scores: figuresOf(scoresOf(timeline, seatId), timeline.sign),
  };
}

/** The figures of `scores`, none before the first round. */
function figuresOf(scores: readonly number[], sign: 1 | -1): RoundScoreFigures | undefined {
  if (scores.length === 0) return undefined;
  const high = Math.max(...scores);
  const low = Math.min(...scores);
  return { best: sign === 1 ? high : low, worst: sign === 1 ? low : high, average: sum(scores) / scores.length };
}
