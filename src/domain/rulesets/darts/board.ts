import { itemAt } from '@/lib/list';

/** The dartboard as the World Darts Federation sets it: the order of its numbers and the edges of its rings. */

/** The numbers round the board, clockwise from the top. */
export const BOARD_ORDER: readonly number[] = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
/** The degrees a sector spans. */
export const SECTOR_DEG = 360 / BOARD_ORDER.length;

/** The rings' edges as fractions of the double ring's outer edge, from the federation's sizes in millimetres. */
export const BOARD_RINGS = {
  innerBull: 6.35 / 170,
  outerBull: 15.9 / 170,
  trebleInner: 99 / 170,
  trebleOuter: 107 / 170,
  doubleInner: 162 / 170,
} as const;

/** Where `sector` sits round the board, 0 for 20 at the top; a number the board does not have is a bug. */
export function sectorIndex(sector: number): number {
  const index = BOARD_ORDER.indexOf(sector);
  if (index < 0) throw new Error(`${sector} is not a number of the board`);
  return index;
}

/** `sector` between the sectors either side of it, left to right as the board shows them with `sector` on top. */
export function neighbours(sector: number): readonly [number, number, number] {
  const index = sectorIndex(sector);
  const count = BOARD_ORDER.length;
  const at = (i: number): number => itemAt(BOARD_ORDER, (i + count) % count, 'Board sector');
  return [at(index - 1), at(index), at(index + 1)];
}
