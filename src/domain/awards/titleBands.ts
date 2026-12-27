/**
 * The place a seat holds at its table (decision 0023), which decides the titles it may receive.
 * Bands depend on the table size: two seats have only a winner and a last, three add a podium.
 */

/** Where a seat finished: first, on the podium, between, in the lower half, or in the last place. */
export type Band = (typeof BANDS)[number];

/** Every band, from the top of the table down. */
export const BANDS = ['winner', 'podium', 'middle', 'bottom', 'last'] as const;

/** The most places the podium covers. */
export const PODIUM_RANKS = 3;

/**
 * The band of a seat. First place is the winner, shared or not. The last place is the last, then
 * the podium takes the seats up to third, then the ranks past half the table plus one are the
 * bottom, and the rest is the middle: so at four seats the third is on the podium, and at five there
 * is no middle. Seats tied on a rank share its band.
 * @param rank - the seat's rank, 1 for the winner, shared on a tie
 * @param seats - how many seats the table has
 * @param lastRank - the rank of the last place
 */
export function bandOf(rank: number, seats: number, lastRank: number): Band {
  if (rank === 1) return 'winner';
  if (rank === lastRank) return 'last';
  if (rank <= PODIUM_RANKS) return 'podium';
  return rank > Math.floor(seats / 2) + 1 ? 'bottom' : 'middle';
}
