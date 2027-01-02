import type { PieceArt } from '@/ui/icons/pieces/piece';
import { box, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Kingdomino's square tiles, seen from above with what stands on them. */

const WHEAT = '#E8B62F';
const FOREST = '#3C8C3F';
const WATER = '#2F9BD8';
const GRASS = '#9CCB3E';
const MUD = '#B39A70';
const ROCK = '#2F2724';

/** A wheat field and its mill. */
export const WHEAT_FIELD = tile('#B9851A', WHEAT, [
  drawn('#C98F17', 1.1, 'M3 24c5-2.5 9-2.5 13-1s9 1.5 13-.5M3 28c6-2.5 10-2 14-1s8 1 12-.5M3 19.5c3-1.5 5-2 8-1.5M21 19c3 0 5 .5 8-.5'),
  drawn('#F8DC7A', 1, 'M4 26c5-2 9-1.8 12-.8M19 25.5c3 .5 6 .4 9-.5M4 21.8c2-1 4-1.2 6-1'),
  filled('#7C4327', polygon('12.3,24 13.6,12 18.4,12 19.7,24')),
  filled('#9F5B34', polygon('12.3,24 13.6,12 16,12 16,24')),
  filled('#B5382B', polygon('12.4,12.6 16,7.2 19.6,12.6')),
  filled('#4A2616', box(14.7, 19, 2.6, 5, 1)),
  drawn('#5A3520', 1.2, 'M8.5 4.5L23.5 19.5M23.5 4.5L8.5 19.5'),
  filled(
    '#FFF3D6',
    polygon('9.2,3.4 13.8,8 12,9.8 7.4,5.2'),
    polygon('24.6,5.2 20,9.8 18.2,8 22.8,3.4'),
    polygon('22.8,20.6 18.2,16 20,14.2 24.6,18.8'),
    polygon('7.4,18.8 12,14.2 13.8,16 9.2,20.6')
  ),
  filled('#5A3520', oval(16, 12, 1.5)),
]);

/** One fir of the forest, its top at (x, y). */
const fir = (x: number, y: number): string => `M${x} ${y}l3 4.6h-1.5l2.6 4h-1.7l2.9 4.4h-10.6l2.9-4.4h-1.7l2.6-4h-1.5Z`;

/** A forest of firs. */
export const WOODS = tile('#1D5227', FOREST, [
  filled('#5A3A22', box(8.3, 15, 1.6, 2.5), box(22.1, 15, 1.6, 2.5), box(15.2, 26.5, 1.6, 2.6)),
  filled('#1B5A2C', fir(9.1, 3), fir(22.9, 3)),
  filled('#12431F', 'M9.1 3l3 4.6h-1.5l2.6 4h-1.7l2.9 4.4H9.1ZM22.9 3l3 4.6h-1.5l2.6 4h-1.7l2.9 4.4H22.9Z'),
  filled('#237036', fir(16, 14)),
  filled('#164F27', 'M16 14l3 4.6h-1.5l2.6 4h-1.7l2.9 4.4H16Z'),
  filled('#237036', fir(7.5, 17), fir(24.5, 17)),
  filled('#164F27', 'M7.5 17l3 4.6H9l2.6 4H9.9l2.9 4.4H7.5ZM24.5 17l3 4.6H26l2.6 4h-1.7l2.9 4.4H24.5Z'),
]);

/** A lake and its fishing boat. */
export const LAKE = tile('#1B6A9E', WATER, [
  drawn(
    '#8FDBFA',
    1.3,
    'M3.5 7c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0M21 6c1.3-1.2 2.6-1.2 4 0s2.6 1.2 4 0M3.5 27.5c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0M18.5 28c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0'
  ),
  drawn('#1F7DB4', 1.2, 'M3.5 12.5c1.3-1.2 2.6-1.2 4 0M24 12.5c1.3-1.2 2.6-1.2 4 0'),
  filled('#FFF6E0', 'M17 5.5c5 3 7 7.5 6.5 12H17Z'),
  filled('#E7D3A8', 'M15.2 7.5v10H8.5c1-4 3.3-7.5 6.7-10Z'),
  drawn('#5A3520', 1.4, 'M16.1 4v15'),
  filled('#8C4F2A', 'M5.5 18.5h21c-.8 3.6-3 6-6 6h-9c-3 0-5.2-2.4-6-6Z'),
  filled('#B87543', 'M5.5 18.5h21l-.6 2H6.1Z'),
  drawn('#BFEBFC', 1.3, 'M4.5 24.8c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0'),
]);

/** A sheep looking left, its body centred on (x, y). */
const fleece = (x: number, y: number): string => oval(x, y, 5.4, 4) + oval(x - 3, y - 2, 2.8) + oval(x + 0.3, y - 3, 3) + oval(x + 3.4, y - 1.8, 2.7);

/** A meadow and its sheep. */
export const MEADOW = tile('#6A9628', GRASS, [
  drawn('#76A52B', 1.2, 'M5 9l1 2.5L7.5 9M24 24.5l1 2.5 1.5-2.5M4.5 22l1 2.5L7 22M14 27l1 2.5 1.5-2.5M26 15l1 2.5 1.5-2.5'),
  filled('#FFFFFF', oval(7, 6, 0.9), oval(28, 21.5, 0.9), oval(10, 27, 0.9)),
  drawn('#3A2E2A', 1.5, 'M20 11.5v3.5M24 11.5v3.5'),
  filled('#F4F1E8', fleece(22, 9)),
  filled('#3A2E2A', oval(16.4, 8.2, 2.1, 1.7)),
  drawn('#3A2E2A', 1.8, 'M11 22.5v4M16.5 22.5v4'),
  filled('#FFFFFF', fleece(14, 19.5)),
  filled('#DCD8CC', 'M8.8 20.8c1 2 3 2.7 5.2 2.7s4.3-.7 5.3-2.7c-3 1.3-7.5 1.3-10.5 0Z'),
  filled('#3A2E2A', oval(7.7, 18.5, 2.5, 2)),
]);

/** A swamp, its pools and its reeds. */
export const SWAMP = tile('#7B6543', MUD, [
  filled('#8C7650', oval(10.5, 22.5, 7.5, 4.3), oval(23, 12.5, 6, 3.3)),
  filled('#5E6B4A', oval(10.5, 23, 6, 3), oval(23, 12.9, 4.6, 2.2)),
  drawn('#8FA06D', 0.9, 'M7 22.6h3.5M12 24h2.5M21 12.7h3'),
  drawn(
    '#4E7A33',
    1.3,
    'M11 23c0-6-.5-11-2-15.5M13 23c.3-5 1.2-9 3.2-13.5M9.5 23C8.8 19 7.5 15.5 5.3 12.5M22.5 27.5c0-4 .5-7 2-10M24.5 27.5c.5-2.5 1.5-4.5 3-6.5M20.5 27.5c-.3-2.5-1-4.3-2.3-6'
  ),
  drawn('#5B3318', 2.6, 'M9.2 8.3L8.5 5M15.8 10.3l1.4-3.2M24.3 17.8l1.3-2.8'),
  filled('#8C7650', oval(22.5, 28, 4.5, 1.2)),
]);

/** A mine: its rocks, its timbered mouth and its gold; its tile is too dark to tint a line. */
export const MINE: PieceArt = {
  ...tile('#15100E', ROCK, [
    filled('#5B504A', polygon('2,28 4.5,15 9.5,7.5 15,4 21,6 26.5,13.5 30,28')),
    filled('#7B6F67', polygon('9.5,7.5 15,4 16.5,11 11,15'), polygon('21,6 26.5,13.5 22,15.5')),
    filled('#463C37', polygon('2,28 4.5,15 9.5,7.5 11,15 7.5,28'), polygon('26.5,13.5 30,28 25,28 22,15.5')),
    filled('#0D0A09', 'M10 28V19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5V28Z'),
    filled('#A5692F', box(8.7, 15.5, 2.4, 12.5), box(20.9, 15.5, 2.4, 12.5), box(7.5, 13.5, 17, 2.6, 0.5)),
    drawn('#CF9450', 0.8, 'M9.5 17v10M21.7 17v10M8.5 14.3h15'),
    filled(
      '#F7C02F',
      polygon('12.5,28 14,24.5 17,23.5 19.5,25.5 20.3,28'),
      polygon('4.8,23 6.3,20.5 8,22 7,24.5'),
      polygon('24.8,10.5 26.8,13 24.8,14.2 23.5,12.5'),
      polygon('12,8.5 13.8,7 14.8,8.8 13.2,10.2')
    ),
    filled('#FFE99A', polygon('14,24.5 17,23.5 16,26'), polygon('6.3,20.5 8,22 6.5,22.3')),
  ]),
  hue: '#7B6F67',
};

/** The castle in the middle of its kingdom, as many squares on every side. */
export const CASTLE: PieceArt = {
  ...tile('#2A1D15', '#4A3628', [
    filled(WHEAT, box(2.7, 2.7, 5.5, 5.5, 0.7), box(8.8, 2.7, 14.4, 5.5, 0.7)),
    filled(FOREST, box(23.8, 2.7, 5.5, 5.5, 0.7), box(23.8, 8.8, 5.5, 14.4, 0.7)),
    filled(WATER, box(2.7, 8.8, 5.5, 14.4, 0.7), box(2.7, 23.8, 5.5, 5.5, 0.7)),
    filled(GRASS, box(8.8, 23.8, 14.4, 5.5, 0.7), box(23.8, 23.8, 5.5, 5.5, 0.7)),
    filled('#A9DFF6', box(7.4, 7.4, 17.2, 17.2, 1)),
    filled('#FFFFFF', box(8.7, 14.5, 4, 9), box(19.3, 14.5, 4, 9), box(12, 17, 8, 6.5), box(13.3, 12, 5.4, 6)),
    filled('#D3DEE6', box(11.3, 14.5, 1.4, 9), box(21.9, 14.5, 1.4, 9), box(17.2, 12, 1.5, 5)),
    filled('#2F6DB5', polygon('7.9,14.7 10.7,9.8 13.5,14.7'), polygon('18.5,14.7 21.3,9.8 24.1,14.7'), polygon('12.5,12.3 16,6.5 19.5,12.3')),
    filled('#5B9ADB', polygon('7.9,14.7 10.7,9.8 10.7,14.7'), polygon('18.5,14.7 21.3,9.8 21.3,14.7'), polygon('12.5,12.3 16,6.5 16,12.3')),
    filled('#23588F', 'M14.2 23.5v-2.7a1.8 1.8 0 0 1 3.6 0v2.7Z', box(15.4, 13.7, 1.2, 2.1, 0.6)),
  ]),
  hue: '#7CCBEF',
};

/** A square of the full kingdom, in column and row from 0 to 4. */
const square = (column: number, row: number): string => box(2.9 + column * 5.3, 2.9 + row * 5.3, 5, 5, 0.6);

/** The full kingdom: five squares by five without a gap, its castle wherever it fell. */
export const FULL_KINGDOM: PieceArt = {
  ...tile('#2A1D15', '#F2C54B', [
    filled('#4A3628', box(2.3, 2.3, 27.4, 27.4, 1)),
    filled(WHEAT, square(0, 0), square(1, 0), square(1, 1), square(4, 2), square(4, 3), square(3, 4)),
    filled(GRASS, square(2, 0), square(3, 0), square(0, 4), square(1, 4), square(2, 1)),
    filled(WATER, square(0, 1), square(0, 2), square(1, 2), square(4, 4)),
    filled(FOREST, square(4, 0), square(4, 1), square(3, 2), square(3, 3), square(2, 2)),
    filled(MUD, square(0, 3), square(1, 3)),
    filled('#5B504A', square(2, 3), square(2, 4)),
    filled('#FFFFFF', square(3, 1)),
    filled('#2F6DB5', 'M19.6 12.7V11h3.4v1.7Z', polygon('19.2,10.7 21.3,8.4 23.4,10.7')),
  ]),
  hue: WHEAT,
};
