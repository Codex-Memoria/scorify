import type { ParticipantId } from '@/domain/game/ids';
import { entriesOf } from '@/lib/records';

/**
 * Skyjo scoring for one round, per the Magilano rules. Pure function: each grid's total and who
 * ended the round in, each player's round score out.
 */

/** One round as entered: each player's grid total and who ended the round. */
export interface SkyjoRound {
  /** What each player's grid adds up to once revealed, columns of three identical cards removed. */
  readonly totals: Readonly<Record<ParticipantId, number>>;
  /** Who turned their last card and ended the round. */
  readonly finisherId: ParticipantId;
}

/** Whether the finisher pays double: their total is positive and someone else has as little or less. */
export function finisherDoubled(round: SkyjoRound): boolean {
  const own = round.totals[round.finisherId] ?? 0;
  return own > 0 && entriesOf(round.totals).some(([id, total]) => id !== round.finisherId && total <= own);
}

/** Each player's round score: their grid total, doubled for the finisher when finisherDoubled holds. */
export function skyjoScores(round: SkyjoRound): Record<ParticipantId, number> {
  const doubled = finisherDoubled(round);
  return Object.fromEntries(entriesOf(round.totals).map(([id, total]) => [id, id === round.finisherId && doubled ? total * 2 : total]));
}

/** A revealed grid: 12 cards row by row (index = row × 4 + column), null for a card not entered yet. */
export type SkyjoGrid = readonly (number | null)[];
/** Cards in a grid: three rows of four. */
export const GRID_CARDS = 12;
/** Columns in a grid, three cards each. */
export const GRID_COLUMNS = 4;
/** Card values, from −2 to 12. */
export const CARD_VALUES: readonly number[] = Array.from({ length: 15 }, (_, i) => i - 2);
/** The lower bound of a typed grid total: twelve cards of -2, though cleared columns keep a grid at -20 or more. */
export const MIN_TOTAL = -24;
/** The upper bound of a typed grid total: twelve cards of 12, though cleared columns keep a grid at 140 or less. */
export const MAX_TOTAL = 144;

/** Columns whose three cards share one value: they leave the grid and count for nothing. */
export function clearedColumns(grid: SkyjoGrid): number[] {
  return Array.from({ length: GRID_COLUMNS }, (_, col) => col).filter((col) => {
    const [a, b, c] = [grid[col], grid[col + GRID_COLUMNS], grid[col + 2 * GRID_COLUMNS]];
    return a !== null && a !== undefined && a === b && b === c;
  });
}

/** What a grid adds up to, cleared columns and cards not entered left out. */
export function gridTotal(grid: SkyjoGrid): number {
  const cleared = clearedColumns(grid);
  return grid.reduce<number>((sum, v, i) => (v === null || cleared.includes(i % GRID_COLUMNS) ? sum : sum + v), 0);
}

/** The next card still empty after `index`, back to the first ones past the last, so entering a grid moves on by itself; undefined once it is full. */
export function nextEmptyCard(grid: SkyjoGrid, index: number): number | undefined {
  const next = grid.findIndex((v, i) => i > index && v === null);
  const empty = next === -1 ? grid.indexOf(null) : next;

  return empty === -1 ? undefined : empty;
}

/** Whether every card of the grid is entered. */
export const gridComplete = (grid: SkyjoGrid): boolean => grid.length === GRID_CARDS && grid.every((v) => v !== null);

/** Whether a typed total is within the bounds a grid total can take. */
export const totalPossible = (total: number): boolean => Number.isInteger(total) && total >= MIN_TOTAL && total <= MAX_TOTAL;
