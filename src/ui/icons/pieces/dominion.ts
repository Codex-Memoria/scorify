import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { box, card, drawn, filled, oval, polygon } from '@/ui/icons/pieces/piece';

/* Dominion's victory cards and its curse: each its picture, under the shield that gives its points. */

const VICTORY = '#6FAF4A';
const CURSE = '#8E5BB0';

/* The digits of a card's points, their top at `y`. */
const one = (y: number): string => `M10.2 ${y + 1.7}l2.1-1.7v7.8`;
const three = (y: number): string => `M8.6 ${y + 0.9}c1-1.3 4.6-1.2 4.7 1 .1 1.3-1.3 1.9-2.5 1.9 1.5 0 3 .7 2.9 2.2-.2 2.3-4.1 2.5-5.3.9`;
const six = (y: number): string => `M12.8 ${y}c-3 .4-4.5 2.8-4.5 5.25a2.55 2.55 0 1 0 2.55-2.55c-1.45 0-2.55 1-2.55 2.55`;
const minusOne = (y: number): string => `M7.2 ${y + 4.2}h2M11.8 ${y + 1.5}l1.8-1.5v7.8`;

/** The left half of a notched shield from its top left corner, then its right half from the middle of its top. */
const SHIELD_LEFT = 'c1.3.6 2.7.6 4 0v11.2c-2.5-1.1-4.3-3-4-6.1.9-.8.9-1.8 0-2.5Z';
const SHIELD_RIGHT = 'c1.3.6 2.7.6 4 0v2.6c-.9.7-.9 1.7 0 2.5.3 3.1-1.5 5-4 6.1Z';

/** The shield of the victory points, half red and half dark green, its top left corner at (x, y). */
function shield(x: number, y: number): PieceShape[] {
  const left = `M${x} ${y}${SHIELD_LEFT}`;
  const right = `M${x + 4} ${y}${SHIELD_RIGHT}`;

  return [
    drawn('#1B1D22', 1.3, left, right),
    filled('#CF2F49', left),
    filled('#14503C', right),
    drawn('#F4A3B0', 0.9, `M${x + 1} ${y + 2.5}l1.8-1M${x + 1.2} ${y + 7}l1.8-1.1`),
    drawn('#4F9A7C', 0.9, `M${x + 5.3} ${y + 2.3}h1.5M${x + 5.3} ${y + 6.3}h1.5`),
  ];
}

/** What a card is worth: its digits beside the shield, their top at `y`. */
const worth = (digits: (y: number) => string, y: number): PieceShape[] => [
  drawn('#FFF8E4', 3.6, digits(y)),
  drawn('#1E1A18', 2, digits(y)),
  ...shield(16.7, y - 1.1),
];

/** A card framed in `color`, with its `picture` on `sky` and its `points` on top. */
function pointsCard(color: string, sky: string, picture: readonly PieceShape[], points: readonly PieceShape[]): PieceArt {
  return card(color, [filled(sky, box(5.2, 3.5, 21.6, 24.5, 0.8)), ...picture, ...points]);
}

/** The ground of a picture, under the `ridge` that crosses it from its left side to its right. */
const ground = (ridge: string): string => `${ridge}V27.2a.8.8 0 0 1-.8.8H6a.8.8 0 0 1-.8-.8Z`;

/** An estate, for 1 point: an arcade round a fountain. */
export const ESTATE_CARD = pointsCard(
  VICTORY,
  '#BFE2F3',
  [
    filled('#8CC152', ground('M5.2 22h21.6')),
    filled('#F0C79A', box(6, 17.5, 20, 5.5)),
    filled('#B4573C', polygon('5.2,18 7.2,14.8 24.8,14.8 26.8,18')),
    filled('#D77A55', polygon('12,18 16,13.6 20,18')),
    filled('#7C4A35', ...[6.9, 10.7, 14.8, 18.9, 22.7].map((x) => `M${x} 23v-2.4a1.2 1.2 0 0 1 2.4 0v2.4Z`)),
    filled('#DDE7EA', oval(16, 25.7, 4.2, 1.5)),
    filled('#62B6DB', oval(16, 25.4, 3.1, 0.9)),
    drawn('#FFFFFF', 0.9, 'M16 25.2v-2.2M14.7 24.2c.2-.9.7-1.3 1.3-1.3s1.1.4 1.3 1.3'),
  ],
  worth(one, 5.9)
);

/** A duchy, for 3 points: a castle over its valley. */
export const DUCHY_CARD = pointsCard(
  VICTORY,
  '#A9D8E6',
  [
    filled('#6FA79B', polygon('5.2,20.5 9,15.5 13,19.5 18,15 26.8,21 26.8,24 5.2,24')),
    filled('#DAD3C4', box(13.3, 15.5, 2.6, 6.5), box(18.8, 15.5, 2.6, 6.5), box(15.5, 17.5, 3.6, 4.5)),
    filled('#8D4A35', polygon('12.7,15.8 14.6,12.8 16.5,15.8'), polygon('18.2,15.8 20.1,12.8 22,15.8')),
    filled('#3F8F4E', ground('M5.2 21.5c4-1.5 7 0 10.5.5s7.5-.3 11.1-1.5')),
    filled('#256039', polygon('6,26.5 8,20.8 10,26.5'), polygon('9.7,27.3 11.3,22.8 12.9,27.3'), polygon('22,26.8 23.8,21.8 25.6,26.8')),
    filled('#5FB0D3', 'M16.3 28c0-2.3-1.5-2.6-.8-5.7l1.7.2c-.2 2.3 2.7 2.8 3 5.5Z'),
  ],
  worth(three, 5.9)
);

/** A province, for 6 points: a walled city at sunset. */
export const PROVINCE_CARD = pointsCard(
  VICTORY,
  '#F9AE52',
  [
    filled('#FFE38A', oval(8.3, 17.6, 2.5)),
    filled('#D9794A', ground('M5.2 21.5c7-1.8 14-1.8 21.6 0')),
    filled('#F3E3CB', 'M8 26v-7.5h1.4v1.3h1.5v-1.3h1.5v3h2v-1.3h1.3v1.3h1.3v-1.3h1.3v1.3h2v-3h1.5v1.3h1.5v-1.3h1.4V26Z'),
    filled('#C6A98C', box(11.3, 21.5, 1.1, 4.5), box(23.6, 19.8, 1.1, 6.2)),
    filled('#7A4029', 'M14.7 26v-1.9a1.6 1.6 0 0 1 3.2 0V26Z', box(9, 21, 1.1, 1.7, 0.5), box(21.7, 21, 1.1, 1.7, 0.5)),
    filled('#A84E34', ground('M5.2 25.7c7-.8 14-.8 21.6 0')),
  ],
  worth(six, 5.9)
);

/** A curse, for a point less: a raven on its branch. */
export const CURSE_CARD = pointsCard(
  CURSE,
  '#BFDAD8',
  [
    drawn('#55606A', 1.5, 'M6.3 16.3c5.7-1.6 12.4.2 19.2-2.3M19.5 15l3.3-3.4M9.3 15.7l-2-2.3'),
    filled('#1C1722', 'M6.6 9.2l3.1-1.3c.5-1.9 2.6-2.7 4.3-1.6 3.5.8 7.4 3.5 11.1 8.7l-4.7-.9c-3.3 1.6-7.6 1.4-9.8-1.7-.6-.9-.9-1.7-.8-2.4Z'),
    filled('#453A55', 'M14.7 8.9c2.6.7 5 2.3 7.1 4.7-3.1.2-6-1.2-7.1-4.7Z'),
    drawn('#1C1722', 1, 'M13.7 13.9v1.9M16 14.1v1.7'),
    filled('#FFF8E4', oval(11.4, 8.1, 0.8)),
  ],
  worth(minusOne, 18)
);

/** Any other victory card: a garden, under a shield whose points are its own. */
export const GARDEN_CARD = pointsCard(
  VICTORY,
  '#BFE2F3',
  [
    filled('#7DBB4E', ground('M5.2 19.5c7-1.2 14-1.2 21.6 0')),
    filled('#F3E7C4', polygon('14.8,19 17.2,19 21,28 11,28')),
    filled('#2F6B2A', oval(8.6, 18.3, 3.2), oval(23.4, 18.3, 3.2)),
    filled('#4C9440', oval(7.9, 17.5, 1.9), oval(22.7, 17.5, 1.9)),
    filled('#E8456B', oval(7.3, 23.3, 1.2), oval(10.3, 22.4, 1), oval(8.5, 26, 1.3), oval(24.7, 23.3, 1.2), oval(21.7, 22.4, 1), oval(23.5, 26, 1.3)),
  ],
  shield(12, 5)
);
