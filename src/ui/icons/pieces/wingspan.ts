import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { leaf } from '@/ui/icons/pieces/laurel';
import { box, card, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Wingspan's cards, goal board, eggs and food tokens. */

const PAPER = '#F4EFE2';
const BROWN = '#B9742F';
const TEAL = '#7FB9B8';
const TEAL_DARK = '#4B8988';

/** A bird on its branch: a red, green and blue bunting. */
const BUNTING: readonly PieceShape[] = [
  drawn('#7A5230', 1.7, 'M8 22.3c5-.8 10-.3 16.5-2.3'),
  filled('#2E4F8F', 'M17.5 17.5l4.3 7.5 1.7-.8-2.8-8.5Z'),
  filled('#D63B2F', 'M9.7 12.5c-.3 4.7 1.5 8.3 5.3 8.8 3 .2 5.5-1.8 6-5.3l-6.5-7Z'),
  filled('#5D9E37', 'M13.5 10.8c3.8-.3 7.5 2.5 8.3 7.4-3.5.3-7.3-2.5-8.3-7.4Z'),
  filled('#2F65B8', 'M9.5 13.2c-.8-3.7 1-6.7 4-6.7 2.7 0 4.3 2.2 3.7 5-2 1.8-5 2.5-7.7 1.7Z'),
  filled('#4A4038', polygon('9.8,9.3 6.3,10.3 9.6,11.6')),
  filled('#FFFFFF', oval(12.3, 9.3, 0.9)),
  filled('#1B1B1B', oval(12.2, 9.3, 0.5)),
];

/** A bird card: its habitat, its bird and the band of its power. */
export const BIRD_CARD: PieceArt = {
  ...card(PAPER, [
    ...BUNTING,
    filled('#8C8880', 'M4.8 3.2a1.6 1.6 0 0 1 1.6-1.6h4v4.5H4.8Z'),
    filled('#F2B52B', polygon('7.6,2 9.3,3.8 7.6,5.6 5.9,3.8')),
    filled(BROWN, box(3.8, 25, 24.4, 3.3)),
    drawn('#F4DDBF', 0.9, 'M7.5 26.6h13'),
  ]),
  hue: '#3E74B8',
};

/** The leaves of a bonus card's back along its stem, on the `side` they grow from. */
const stemLeaves = (side: 1 | -1): string[] => [8, 13, 18, 23].map((y) => leaf(16, y, side * 128, 9));

/** A bonus card, by its leafy back, and the feather that marks points with a plus. */
export const BONUS_CARD = card('#2F6636', [
  drawn('#9CC47A', 1.1, 'M16 27V6'),
  filled('#9CC47A', leaf(16, 7, 180, 5), ...stemLeaves(1), ...stemLeaves(-1)),
  filled('#1E4424', oval(16, 19.7, 9.6)),
  filled(PAPER, oval(16, 19.3, 9)),
  drawn('#B9742F', 2.2, 'M8.8 19.3h5M11.3 16.8v5'),
  filled('#5B524A', 'M16 25.7c-1.5-6 .8-10.7 6.8-12.7 1 5.8-1 10.7-5.3 11.3Z'),
  drawn(PAPER, 0.9, 'M17 24.5c.7-3.5 2.2-6.3 4.2-8.7'),
]);

/** The tops of the goal board's rows. */
const GOAL_ROWS = [3.5, 12.1, 20.7] as const;

/** The end-of-round goals: their board, a tile and its places on each row, and a player's cube. */
export const GOAL_BOARD: PieceArt = {
  ...tile('#8F8878', '#DAD7CC', [
    filled('#6DA63C', ...GOAL_ROWS.map((y) => box(12.5, y, 16, 7.8, 0.8))),
    filled('#A9D07A', ...GOAL_ROWS.flatMap((y) => [13.7, 18.7, 23.7].map((x) => box(x, y + 1.7, 3.7, 4.4, 0.7)))),
    filled('#8F8878', ...GOAL_ROWS.map((y) => box(3, y, 8.3, 7.8, 1))),
    filled('#FFFFFF', ...GOAL_ROWS.map((y) => box(3.7, y + 0.7, 6.9, 6.4, 0.6))),
    filled('#8E6FB5', oval(7.15, 7.4, 1.9, 2.5)),
    filled('#2F7FC2', 'M4.8 16.3c1.2-1.7 2.9-1.8 4.1-.5l1-.8v2.6l-1-.8c-1.2 1.3-2.9 1.2-4.1-.5Z'),
    filled('#6B625A', 'M4.7 24h4.9c0 1.9-1 2.9-2.45 2.9S4.7 25.9 4.7 24Z'),
    filled('#9E1F2B', box(18, 12.5, 5.3, 5.3, 0.5)),
    filled('#DB3B46', box(18, 12.5, 5.3, 3.8, 0.5)),
  ]),
  hue: '#86B356',
};

/** An egg of `size` standing on (x, y). */
function egg(x: number, y: number, size: number): string {
  const at = (dx: number, dy: number): string => `${x + dx * size} ${y + dy * size}`;

  return `M${at(0, -15)}C${at(3.5, -15)} ${at(6, -10)} ${at(6, -5.8)}S${at(3.5, 0)} ${at(0, 0)}S${at(-6, -1.6)} ${at(-6, -5.8)}S${at(-3.5, -15)} ${at(0, -15)}Z`;
}

/** An egg laid on the birds, its edge, its shell and its light. */
const laidEgg = (edge: string, shell: string, x: number, y: number): PieceShape[] => [
  filled(edge, egg(x, y, 0.95)),
  filled(shell, egg(x, y - 1.1, 0.79)),
  drawn('#FFFFFF', 1.2, `M${x - 2.3} ${y - 5}c-.1-1.9.5-3.5 1.5-4.7`),
];

/** Three of the eggs laid on the birds. */
export const EGGS: PieceArt = {
  ...tile('#8F8878', PAPER, [
    ...laidEgg('#6E5588', '#B69CCF', 9.6, 19.5),
    ...laidEgg('#55813F', '#A5CC7D', 22.4, 19.5),
    ...laidEgg('#1F7486', '#55B5C6', 16, 27.3),
  ]),
  hue: '#6DB5B0',
};

/** A food token of `color` centred on (x, y). */
const foodToken = (color: string, edge: string, x: number, y: number): PieceShape[] => [
  filled(edge, oval(x, y, 7.2)),
  filled(color, oval(x, y, 6.1)),
];

/** Food kept on a card: a seed, a fish and fruit. */
export const FOOD_TOKENS: PieceArt = {
  ...tile('#8F8878', PAPER, [
    ...foodToken('#F0A24A', '#A8641A', 21, 10.2),
    filled('#FFF3DC', 'M18 13.5c-.6-3.4 1.5-6.3 5.9-7 .4 4.2-1.9 7-5.9 7Z'),
    drawn('#A8641A', 0.9, 'M18 13.5l4.2-4.7'),
    ...foodToken('#4D9CC9', '#1E5F87', 21, 21.3),
    filled('#EAF6FC', 'M16.3 21.3c2-2.6 5.2-2.8 7.3-.7l2.2-1.7v4.8l-2.2-1.7c-2.1 2.1-5.3 1.9-7.3-.7Z'),
    ...foodToken('#C7394E', '#7E1A2B', 10.7, 15.7),
    drawn('#CFE7B0', 1.1, 'M8.8 16.8c0-2.5 1.3-4.6 3.4-5.6M12.8 16.3c.2-1.9 0-3.6-.6-5.1'),
    filled('#FFE3E0', oval(8.6, 17.7, 2), oval(13, 17.5, 2)),
  ]),
  hue: '#C94A5B',
};

/** A card tucked under a bird's. */
export const TUCKED_CARD: PieceArt = {
  hue: TEAL,
  shapes: [
    filled('#14171B', box(1, 9.5, 21, 22, 2.5)),
    filled(TEAL, box(2.2, 10.7, 18.6, 19.6, 1.5)),
    drawn(TEAL_DARK, 1.3, 'M3.5 24.5c3 1 5 2.8 6 5.3M3.5 19.5c5 1.3 9 5 10.5 10.3'),
    filled('#14171B', box(9, 0.3, 22.5, 25, 2.8)),
    filled(PAPER, box(10.3, 1.6, 19.9, 22.4, 1.6)),
    filled('#8C8880', 'M10.3 3.2a1.6 1.6 0 0 1 1.6-1.6h3.5V6h-5.1Z'),
    filled(BROWN, box(10.3, 18.7, 19.9, 3)),
    drawn('#7A5230', 1.4, 'M13.5 17c4-.5 8-.3 13.5-1.7'),
    filled('#55749A', 'M15 11c-.3-3 1.3-5 3.5-5s3.6 1.7 3.3 3.8c2 1.5 3.3 3.7 3.7 6.5-2-.2-3.3-.6-4.5-1.3-3.5.6-5.7-1-6-4Z'),
    filled('#DCE6EE', 'M15 11c.3 3 2.5 4.6 6 4-2.5-.8-4-2.3-4.5-4.3Z'),
    filled('#4A4038', polygon('15.4,8 12.5,9 15.1,10')),
    filled('#FFFFFF', oval(17.6, 8.2, 0.8)),
  ],
};
