/**
 * Who starts: a coin toss or a seat drawn at random. Pure functions; the random number, between 0
 * and 1, is given by the caller.
 */

/** The side a tossed coin lands on. */
export type CoinSide = 'heads' | 'tails';

/** The side the coin lands on for `random`, each with the same chance. */
export function tossCoin(random: number): CoinSide {
  return random < 0.5 ? 'heads' : 'tails';
}

/** One seat out of `count`, each with the same chance. */
export function drawSeat(random: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(random * count)));
}
