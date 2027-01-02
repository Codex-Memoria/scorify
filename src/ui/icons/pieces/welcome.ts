import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { box, card, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Welcome To's effects and plans, each its sign on a cream square edged with its colour on the score sheet. */

/** A square of the score sheet for `color`, with its sign. */
const square = (edge: string, color: string, shapes: readonly PieceShape[]): PieceArt => ({ ...tile(edge, '#F7EFD9', shapes), hue: color });

/** A house a city plan asks for, its left wall at (x, y). */
const planHouse = (x: number, y: number): string => `M${x} ${y}l2.3-1.9 2.3 1.9v2.9h-4.6Z`;

/** The first city plan: the houses it asks for, then its points for the first and for the next. */
export const CITY_PLAN: PieceArt = {
  ...card('#F1E8CE', [
    filled('#7FC4CF', ...[3.5, 8, 12.5, 17, 21.5, 26].map((y) => box(3.8, y, 1.5, 2.6))),
    drawn('#C9372C', 1.3, 'M15.8 7.5v-4l2.6 4v-4M24.3 4.5l1.3-1v4', oval(21, 4.3, 0.9)),
    filled('#D8CBA6', box(6.5, 9.2, 20.3, 11.6, 0.8)),
    filled('#5A5148', ...[8, 14.35, 20.7].flatMap((x) => [planHouse(x, 11.8), planHouse(x, 17.3)])),
    filled('#3E3833', polygon('11.3,21.2 14.8,22.9 15.7,26.7 13.3,29.8 9.3,29.8 6.9,26.7 7.8,22.9')),
    drawn('#FFFFFF', 1.2, 'M11.3 25.6a1.1 1 0 1 0-.01 0a1.3 1.1 0 1 0 .01 0'),
    filled('#B3A682', polygon('21.7,21.2 25.2,22.9 26.1,26.7 23.7,29.8 19.7,29.8 17.3,26.7 18.2,22.9')),
    drawn('#3E3833', 1.2, 'M22.4 27.9v-4.3l-2.3 3.1h3.3'),
  ]),
  hue: '#4FA79B',
};

/** A palm's fronds from the top of its trunk, each step from the last. */
const FRONDS =
  'c-1.5-2.5-4-3-6-1.3 2-.2 3.3.2 4 1.3-2.3.2-3.3 1.8-3.2 4 1.3-1.8 2.7-2.7 5.2-4 .5 2 .3 3.3-.3 5 1.8-1.2 2.3-2.8 1.8-4.7 2.5.7 3.7 1.7 4.5 3.5.6-2.3-.5-3.8-2.7-4.2 1-.8 2.3-1 4-.3-1.3-2.2-4.3-2.5-7.3.7Z';

/** The fronds of a palm whose trunk ends at (x, y), at `scale`. */
function fronds(x: number, y: number, scale: number): string {
  const outline = FRONDS.replace(/-?\d*\.?\d+/g, (length) => ` ${(Number(length) * scale).toFixed(2)}`);

  return `M${x} ${y}${outline}`;
}

/** A park: palms on a green cloud. */
export const PARK_CARD = square('#2C7F4E', '#3FA56A', [
  filled('#A6DDB4', oval(10.5, 17.5, 7), oval(19.5, 13, 7.5), oval(22.5, 20.5, 6), oval(13, 22.5, 6)),
  drawn('#7A4E2A', 2, 'M12.8 28c-.1-5-.7-9-2.3-13.5M21.5 28c0-2.7.3-5 1-7'),
  filled('#1E7F4C', fronds(10.3, 14.5, 1.25), fronds(22.3, 20.5, 1)),
]);

/** A pool and its parasol. */
export const POOL_CARD = square('#2380A3', '#45B5D8', [
  filled('#BDE8F5', polygon('3.5,6.5 28.5,10 27,28 5.5,26')),
  filled('#FFFFFF', oval(18, 22.3, 9.3, 4.6)),
  filled('#27A2CC', oval(18, 22.3, 7.7, 3.3)),
  drawn('#C6F0FA', 1.1, 'M12.5 22c1.2-1 2.4-1 3.6 0s2.4 1 3.6 0'),
  drawn('#7A8C96', 1.3, 'M21.8 21v-5.5c0-1.6 2.1-1.6 2.1 0M25 21v-5M21.8 18h3.2'),
  drawn('#7A5230', 1.5, 'M11 8v13'),
  filled('#E4574C', 'M3.7 12.5c.4-4.7 3.3-7.3 7.3-7.3s6.9 2.6 7.3 7.3Z'),
  filled('#FFF6E0', 'M8.2 12.5c0-3.7 1.1-6.3 2.8-7.3 1.7 1 2.8 3.6 2.8 7.3Z'),
]);

/** A temp agency: a road barrier on its sign. */
export const TEMP_AGENCY_CARD = square('#B85A17', '#F0893E', [
  filled('#D96A1E', polygon('16,2.5 29.5,16 16,29.5 2.5,16')),
  filled('#F9AE74', polygon('16,4.6 27.4,16 16,27.4 4.6,16')),
  drawn('#7A3A10', 1.8, 'M10 9v15M22 9v15M7.8 24h4.4M19.8 24h4.4'),
  filled('#FFF6E0', box(5.5, 10.5, 21, 4, 0.7), box(5.5, 16.5, 21, 4, 0.7)),
  filled('#D9481C', ...[10.5, 16.5].flatMap((y) => [6.5, 13, 19.5].map((x) => `M${x + 2.2} ${y}h2.9l-2.2 4h-2.9Z`))),
]);

/** The pales of the estate's fence. */
const PALES = [3.7, 7.7, 11.7, 15.7, 19.7, 23.7].map((x) => `M${x} 28v-5.5l1.6-1.7 1.6 1.7v5.5Z`);

/** A housing estate: houses behind a fence. */
export const HOUSING_CARD = square('#5B3F8F', '#8566B8', [
  filled('#CDBBE8', polygon('4,8 28,4.5 27,24 4.5,25.5')),
  filled('#FFFFFF', box(6.5, 14, 9.5, 10), box(16, 12, 9.5, 12)),
  filled('#E4DAF2', box(16, 12, 2, 12)),
  filled('#6B4A9E', polygon('4.8,14.8 11.2,8.5 17.5,14.8'), polygon('14.5,12.8 20.7,6.3 27,12.8')),
  filled('#8566B8', box(9.7, 16.3, 3, 3), box(20.2, 14.5, 3, 3)),
  filled('#FFFDF6', box(3.3, 24, 24.4, 1.7), ...PALES),
  drawn('#6B4A9E', 0.8, ...PALES),
]);

/** A « bis » house: its letter box. */
export const BIS_CARD = square('#A32A52', '#E2557F', [
  filled('#F8C3D2', polygon('7.5,4 24.5,4 28.5,11 26.5,23.5 5.5,23.5 3.5,11')),
  filled('#7A4E2A', box(14.2, 22, 4, 7.5)),
  filled('#B32C57', 'M5 22.7v-7.4c0-3.4 2.1-5.4 5-5.4h11.6c2.9 0 5 2 5 5.4v7.4Z'),
  filled('#E2557F', 'M14 22.7v-7.4c0-3.4-1.6-5.4-4-5.4h11.6c2.9 0 5 2 5 5.4v7.4Z'),
  drawn('#8C1B40', 1.3, 'M7.3 16.5h4.2'),
  drawn('#FFFFFF', 1.4, 'M16.3 14.5v5h1.2c1.7 0 1.7-2.5 0-2.5 1.4 0 1.4-2.5 0-2.5ZM20.3 14.5v5M24.3 14.8c-2-.7-2.5 1.7-1 2.2 1.7.5 1.2 3.1-1 2.3'),
  drawn('#7A4E2A', 1.4, 'M21 10V4.8'),
  filled('#F2B93B', box(21, 3.8, 5, 3.5, 0.4)),
]);

/** The refused permits: their column on the score sheet, its first box crossed. */
export const REFUSED_CARD: PieceArt = {
  ...tile('#8F2E12', '#E0603A', [
    filled('#FFF6E0', ...[3.3, 12.1, 20.9].map((y) => box(8.5, y, 15, 7.8, 2.4))),
    drawn('#22262B', 2, 'M10.8 9.2l9.7-4M11.5 5.5l9.5 3.6M12.5 9.7l7-5'),
    drawn(
      '#8F2E12',
      1.7,
      'M14.3 14.3c.8-1 3.3-.9 3.4.6.1 1-.9 1.3-1.8 1.3 1 0 2.1.5 2 1.6-.2 1.6-2.8 1.7-3.7.6M17.7 22.7h-2.9l-.2 2c.9-.5 3.2-.4 3.2 1.3 0 1.8-2.4 2-3.5 1'
    ),
  ]),
  hue: '#D8482B',
};
