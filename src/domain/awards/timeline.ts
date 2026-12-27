import { decidedWinnerOf } from '@/domain/game/decidedWinner';
import type { RankingEntry } from '@/domain/game/scoring';
import { rankTotals, runningTotals } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import type { ParticipantId } from '@/domain/game/ids';
import { itemAt, onlyItem } from '@/lib/list';

/**
 * How a game unfolded round after round: who led, who trailed, who won each round. Shared by the
 * end-of-game titles and the highlights announced after each round.
 */

/** The part of a game a timeline reads: its seats, rounds and rules. */
export type TimelineGame = Pick<Game, 'participants' | 'rounds' | 'rulesSnapshot'>;

/** A game's ranking and sole round winner after each round, worked out once for the titles and highlights. */
export interface Timeline {
  readonly game: TimelineGame;
  readonly rounds: number;
  readonly seats: number;
  /** 1 when the highest score wins, -1 when the lowest does: `sign * score` is bigger when better. */
  readonly sign: 1 | -1;
  /** Ranking after each round, from the first to the last. */
  readonly history: readonly (readonly RankingEntry[])[];
  /** Who alone scored best in each round. */
  readonly roundWinners: readonly (ParticipantId | undefined)[];
}

/** The one key with the highest score, or undefined on a tie. */
function uniqueMax(scores: readonly { readonly id: ParticipantId; readonly score: number }[]): ParticipantId | undefined {
  const best = Math.max(...scores.map((s) => s.score));
  return onlyItem(scores.filter((s) => s.score === best))?.id;
}

/** Running totals ranked after each round, in a single pass over the rounds; the winner the rules decided leads the last one only. */
function rankingsAfterEachRound(game: TimelineGame): RankingEntry[][] {
  const winner = decidedWinnerOf(game);
  const lastIndex = game.rounds.length - 1;

  return runningTotals(game).map((sums, i) =>
    rankTotals(game.participants, { sums, last: game.rounds[i], rules: game.rulesSnapshot, winner: i === lastIndex ? winner : undefined })
  );
}

/** Ranks the game after each round and finds who alone scored best in each round. */
export function buildTimeline(game: TimelineGame): Timeline {
  const sign = game.rulesSnapshot.winCondition === 'highest' ? 1 : -1;
  return {
    game,
    rounds: game.rounds.length,
    seats: game.participants.length,
    sign,
    history: rankingsAfterEachRound(game),
    roundWinners: game.rounds.map((r) => uniqueMax(game.participants.map((p) => ({ id: p.id, score: sign * (r.scores[p.id] ?? 0) })))),
  };
}

/** Adds up `values`; 0 for none. */
export const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);
/** Seat `id`'s score in each round, 0 where it has none. */
export const scoresOf = (t: Timeline, id: ParticipantId): number[] => t.game.rounds.map((r) => r.scores[id] ?? 0);
/** The ranking after `round` (0-based); callers pass a round the game has. */
export const rowsAt = (t: Timeline, round: number): readonly RankingEntry[] => itemAt(t.history, round, 'Ranking after each round');
/** The ranking after the last round. */
export const finalRows = (t: Timeline): readonly RankingEntry[] => rowsAt(t, t.rounds - 1);

/** Seat `id`'s ranking row after `round` (0-based); callers pass the game's own seats. */
function rowAt(t: Timeline, round: number, id: ParticipantId): RankingEntry {
  const row = rowsAt(t, round).find((r) => r.participant.id === id);
  if (!row) throw new Error(`Seat ${id} is not ranked after round ${round + 1}`);
  return row;
}

/** Rank after `round` (0-based). */
export const rankAt = (t: Timeline, round: number, id: ParticipantId): number => rowAt(t, round, id).rank;
/** How many rounds seat `id` alone scored best in. */
export const roundWins = (t: Timeline, id: ParticipantId): number => t.roundWinners.filter((w) => w === id).length;

/** The seat alone in first place after `round` (0-based), or undefined on a tie. */
export function soleLeaderAt(t: Timeline, round: number): ParticipantId | undefined {
  return onlyItem(rowsAt(t, round).filter((r) => r.rank === 1))?.participant.id;
}

/** The rank of the last place after `round`, shared when tied. */
export const lastRankAt = (t: Timeline, round: number): number => Math.max(...rowsAt(t, round).map((r) => r.rank));

/** The seat alone in last place after `round` (0-based), or undefined on a tie or at a one-seat table. */
export function soleLastAt(t: Timeline, round: number): ParticipantId | undefined {
  const last = lastRankAt(t, round);
  const bottom = onlyItem(rowsAt(t, round).filter((r) => r.rank === last));
  return last > 1 ? bottom?.participant.id : undefined;
}

/** The one seat with the highest `score`, or undefined on a tie. */
export function uniqueBest(t: Timeline, score: (id: ParticipantId) => number): ParticipantId | undefined {
  return uniqueMax(t.game.participants.map((p) => ({ id: p.id, score: score(p.id) })));
}

/** Total after `round` (0-based). */
export const totalAt = (t: Timeline, round: number, id: ParticipantId): number => rowAt(t, round, id).total;
