import type { Scored } from '@/domain/game/scoring';
import { runningTotals, totalOf } from '@/domain/game/scoring';
import type { ParticipantId } from '@/domain/game/ids';

/** The score chart's maths: one line per seat, the axis range and its labels. */

/** What the score chart plots: each seat's running total (`cumul`) or its points in each round. */
export type ChartMode = 'cumul' | 'round';

/** Multiples of a power of ten that make round axis steps. */
const NICE_STEPS = [0.5, 1, 2, 2.5, 5];

/** The chart's rounds' axis: the rounds its points stand on, and the ends of its scale. */
export interface RoundsAxis {
  /** The round of the first point: 0 for running totals, which start from 0 before any round. */
  readonly first: number;
  readonly last: number;
  /** The scale's two ends, in rounds. */
  readonly domain: readonly [number, number];
}

/**
 * The rounds' axis of `rounds` played rounds. Running totals start at round 0; a single round of points
 * sits in the middle of the scale, not on its edge.
 */
export function roundsAxis(mode: ChartMode, rounds: number): RoundsAxis {
  if (mode === 'cumul') return { first: 0, last: rounds, domain: [0, rounds] };
  return { first: 1, last: rounds, domain: rounds > 1 ? [1, rounds] : [0, 2] };
}

/**
 * Each seat's line in seat order, one value per round of the rounds' axis: its running total, which
 * starts from 0 before the first round, or its points in each round.
 */
export function chartSeries(game: Scored, mode: ChartMode): number[][] {
  if (mode === 'round') return game.participants.map((p) => game.rounds.map((r) => r.scores[p.id] ?? 0));
  const running = runningTotals(game);
  return game.participants.map((p) => [0, ...running.map((sums) => totalOf(sums, p.id))]);
}

/**
 * Top of the axis: three equal steps of 0.5, 1, 2, 2.5 or 5 times the power of ten of `value`, the
 * smallest that reaches it; 10 when nothing is above 0.
 */
export function niceMax(value: number): number {
  if (value <= 0) return 10;
  const pow = 10 ** Math.floor(Math.log10(value));
  // value < 10 × pow, so three steps of 5 always reach it and the list is never empty.
  const step = Math.min(...NICE_STEPS.filter((s) => s * pow * 3 >= value));
  return step * pow * 3;
}

/** Seats whose colour an earlier seat already has: past the palette size, colours repeat. */
export function repeatedColors(seats: readonly { readonly id: ParticipantId; readonly color: string }[]): ReadonlySet<ParticipantId> {
  const seen = new Set<string>();
  const repeated = new Set<ParticipantId>();
  for (const { id, color } of seats) {
    if (seen.has(color)) repeated.add(id);
    seen.add(color);
  }
  return repeated;
}
