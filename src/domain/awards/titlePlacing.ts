import type { ParticipantId } from '@/domain/game/ids';
import type { Band } from './titleBands';
import { bandOf } from './titleBands';
import type { PerformanceTitleId } from './titleCatalog';
import { finalRows, lastRankAt } from './timeline';
import type { Timeline } from './timeline';

/**
 * Where a seat finished, and the rule of a place title (decision 0023): a place title is given for
 * the place alone, so its rule is data on that place, not a test of how the game went.
 */

/** A seat's place at the end of a game. */
export interface Placing {
  readonly rank: number;
  readonly seats: number;
  readonly band: Band;
  /** Whether no other seat shares the rank. */
  readonly isAlone: boolean;
  /** Whether the seat is in the group just above the last place. */
  readonly isAboveLast: boolean;
}

/**
 * What a place title asks of a seat's place besides its band (TITLE_PLACES): each field left out
 * asks nothing.
 */
export interface PlaceRule {
  /** The fewest seats at the table. */
  readonly minSeats?: number;
  /** The exact rank. */
  readonly rank?: number;
  /** True for a seat alone on its rank, false for seats tied on it. */
  readonly isAlone?: boolean;
  /** The group just above the last place, never the last. */
  readonly isAboveLast?: true;
  /** A title no seat of the game may qualify for. */
  readonly without?: PerformanceTitleId;
}

/** The place of seat `id` after the last round; `id` is one of the game's seats. */
export function placingOf(t: Timeline, id: ParticipantId): Placing {
  const rows = finalRows(t);
  const rank = rows.find((r) => r.participant.id === id)?.rank;
  if (rank === undefined) throw new Error(`Seat ${id} is not ranked`);
  const lastRank = lastRankAt(t, t.rounds - 1);
  const above = Math.max(0, ...rows.map((r) => r.rank).filter((other) => other < lastRank));
  return {
    rank,
    seats: t.seats,
    band: bandOf(rank, t.seats, lastRank),
    isAlone: rows.filter((r) => r.rank === rank).length === 1,
    isAboveLast: rank !== lastRank && rank === above,
  };
}

/** Whether a seat's place meets what the rule asks of it; the `without` clause is for the caller, which knows the other titles. */
export function meetsPlace(rule: Readonly<PlaceRule>, placing: Readonly<Placing>): boolean {
  return (
    placing.seats >= (rule.minSeats ?? 0) &&
    (rule.rank === undefined || placing.rank === rule.rank) &&
    (rule.isAlone === undefined || placing.isAlone === rule.isAlone) &&
    (rule.isAboveLast === undefined || placing.isAboveLast)
  );
}
