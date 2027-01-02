import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { box, card, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Everdell's critter cards, its golden points and the places of its board. */

const GOLD = '#F0BC35';
const GOLD_EDGE = '#9C6A0C';
const PARCHMENT = '#F1E3BE';
const WOOD_BROWN = '#5A3A22';

/** A point token centred on (x, y), its value drawn from there by `value`. */
const pointToken = (x: number, y: number, value: string): PieceShape[] => [
  filled(GOLD_EDGE, oval(x, y + 1, 9.2, 6.7)),
  filled(GOLD, oval(x, y, 9.2, 6.7)),
  drawn('#FFE08A', 1, `M${x - 7.6} ${y}a7.6 5.1 0 0 1 7.6 -5.1`),
  drawn('#4A2E08', 1.8, `M${x} ${y}${value}`),
];

/** A squirrel sitting, its tail behind it. */
const SQUIRREL: readonly PieceShape[] = [
  filled('#A65426', 'M20.8 19.5c4-.5 5.7-4 4.3-7.5-1.2-3-4.8-3.7-6.3-1.3 1.7 0 2.7 1 2.5 2.5-.2 1.7-2.3 2.3-2.8 4.8Z'),
  filled(
    '#D0722F',
    'M9.5 9.5l.8-3 1.7 1.8c2.3-.3 4.3 1 4.3 3.2 0 1-.3 1.7-1 2.3 3 .7 5 3 5 6.2H11.5c0-2 .3-3.3 1-4.5-2.5.3-4.7-.7-5.3-2.5-.3-1.5.8-2.7 2.3-3.5Z'
  ),
  filled('#FBE6C3', 'M12.5 15.5c1.8 1 2.3 2.5 2 4.5h-3c0-2 .3-3.3 1-4.5Z'),
  filled('#2A1710', oval(10.7, 10.7, 0.8), oval(7.5, 12.2, 0.7)),
];

/** The value of most coins, and the sign of a bonus, drawn from the centre of a coin. */
const THREE = 'm-1.5-1.8c.7-.9 3-.8 3.1.7 0 .9-.9 1.3-1.7 1.3 1 0 2 .4 1.9 1.5-.1 1.5-2.7 1.6-3.5.6';
const PLUS = 'm-2.1 0h4.2m-2.1-2.1v4.2';

/** A golden coin centred on (x, y), its `value` drawn from there. */
const coin = (x: number, y: number, value: string): PieceShape[] => [
  filled(GOLD_EDGE, oval(x, y + 0.4, 4.6)),
  filled(GOLD, oval(x, y, 4)),
  drawn('#4A2E08', 1.4, `M${x} ${y}${value}`),
];

/** The ribbon and the parchment under a card's picture, the coin of its `value` at their side. */
const cardText = (ribbon: string, value: string): PieceShape[] => [
  filled(PARCHMENT, 'M3.8 21.5h24.4v7.2a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
  filled(ribbon, box(3.8, 19.3, 24.4, 3.4)),
  drawn(PARCHMENT, 0.9, 'M6.5 21h9'),
  drawn('#B59C6B', 0.9, 'M6.5 25.2h9.5M6.5 27.7h12'),
  ...coin(23, 22.5, value),
];

/** A critter card. */
export const CRITTER_CARD: PieceArt = {
  ...card('#86A94B', [
    filled('#4F7A36', box(3.8, 3.2, 3, 16.5), box(25.2, 3.2, 3, 16.5)),
    filled('#B9D27A', oval(15.5, 8.5, 7.5, 5.5)),
    ...SQUIRREL,
    ...cardText('#7A3440', THREE),
  ]),
  hue: '#6F9A43',
};

/** A prosperity card, in purple: a palace, and the bonus it brings. */
export const PROSPERITY_CARD: PieceArt = {
  ...card('#B79AD6', [
    filled('#E9DCF5', oval(16, 11.5, 9.5, 8)),
    filled('#6B3F96', polygon('6.7,11 9.2,6.5 11.7,11'), polygon('20.3,11 22.8,6.5 25.3,11'), polygon('11.7,9 16,3.3 20.3,9')),
    filled('#FFF6E6', box(7.5, 11, 3.4, 8.7), box(21.1, 11, 3.4, 8.7), box(12.7, 9, 6.6, 10.7), box(10.9, 14, 10.2, 5.7)),
    filled('#6B3F96', 'M14.3 19.7v-3a1.7 1.7 0 0 1 3.4 0v3Z', oval(16, 11.8, 1)),
    ...cardText('#6B3F96', PLUS),
  ]),
  hue: '#8A5DB5',
};

/** The point tokens, of 1 and of 3. */
export const POINT_TOKENS: PieceArt = {
  ...tile('#2F4D1E', '#5E8C3A', [
    ...pointToken(19.8, 10, 'm-1.3-1.9l1.9-1.4v6.6'),
    ...pointToken(12.2, 20.7, 'm-2.3-2.9c.9-1.2 4.2-1.1 4.3.9.1 1.3-1.2 1.8-2.3 1.8 1.3 0 2.7.7 2.6 2.1-.2 2.1-3.7 2.3-4.9.9'),
  ]),
  hue: GOLD,
};

/** A paw, where a worker goes, centred on (x, y). */
const paw = (x: number, y: number): string =>
  oval(x, y + 1.6, 3, 2.4) +
  oval(x - 3.3, y - 0.8, 1.2, 1.5) +
  oval(x - 1.2, y - 2.6, 1.2, 1.6) +
  oval(x + 1.3, y - 2.6, 1.2, 1.6) +
  oval(x + 3.4, y - 0.8, 1.2, 1.5);

/** The journey: a path between the places where a worker ends the year. */
export const JOURNEY_TILE = tile('#3B5A22', '#7FA344', [
  filled('#5B8430', polygon('7,18 10.5,25.5 3.5,25.5'), polygon('12,22 14.7,28 9.3,28'), polygon('27,3 29.5,8.5 24.5,8.5')),
  drawn('#C9AE74', 7, 'M5.5 5.5C12 7 13 12 16.5 16.5s6 7 10 10'),
  drawn('#EAD9AE', 4.8, 'M5.5 5.5C12 7 13 12 16.5 16.5s6 7 10 10'),
  filled('#C9AE74', oval(10.5, 10.3, 7.6, 5.9), oval(20, 23, 7.6, 5.9)),
  filled('#F7ECCF', oval(10.5, 10.3, 6.6, 5), oval(20, 23, 6.6, 5)),
  filled(WOOD_BROWN, paw(10.5, 10.6), paw(20, 23.3)),
  ...coin(20.3, 7.5, THREE),
]);

/** A basic event, the grand tour: a boat, and the place of the worker who holds it. */
export const EVENT_TILE = tile('#2C5A63', '#7DB6B8', [
  drawn('#C4E4E2', 1.2, 'M4 25c2.5 3 7.5 4.3 12 4.1s9.5-1.1 12-4.1M23.5 5.5c1.5-.8 3-.8 4.5 0M21.5 9.5c1.2-.6 2.2-.6 3.3 0'),
  filled('#5E3519', 'M2.7 15.5c8 2.3 18.6 2.3 26.6 0-.3 6.5-5.3 12.5-13.3 12.5S3 22 2.7 15.5Z'),
  filled('#A4652F', 'M4.2 17c7.5 1.7 16.1 1.7 23.6 0-1 5.5-5.5 9.8-11.8 9.8S5.2 22.5 4.2 17Z'),
  drawn('#5E3519', 1.3, 'M16 17V3'),
  filled('#FFF6E0', 'M15 3.5C9.5 4 6.5 8 7 14.8c2.7.8 5.3 1 8 .7Z'),
  drawn('#D0402F', 1.5, 'M8.3 9l3.2 2 2.8-2.7M8 12.5l3.5 2 2.8-2.7'),
  filled('#D0402F', polygon('16,2.5 20.5,4.2 16,6')),
  filled('#5E3519', oval(14, 21, 7.8, 5.3)),
  filled('#F7ECCF', oval(14, 21, 6.7, 4.3)),
  filled(WOOD_BROWN, paw(14, 21.3)),
  ...coin(23.7, 19.5, THREE),
]);
