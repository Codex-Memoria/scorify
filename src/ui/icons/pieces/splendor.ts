import { itemAt } from '@/lib/list';
import type { PieceArt } from '@/ui/icons/pieces/piece';
import { drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Splendor's gem chips, one per colour of card, and its noble tiles. */

/** One value per tone of a stone, from its darkest facets to those light shines on. */
type PerTone = readonly [string, string, string, string, string];

/** The stones' tones: fixed, as the colour is what tells the cards apart. */
const DIAMOND_TONES: PerTone = ['#66788A', '#93A3B1', '#BCC8D2', '#DEE6EC', '#FFFFFF'];
const SAPPHIRE_TONES: PerTone = ['#0B2A66', '#123F93', '#1F5CC0', '#4C8AE3', '#A9CCFA'];
const EMERALD_TONES: PerTone = ['#0B4A2A', '#12693B', '#1D8C50', '#49B377', '#A8E3BF'];
const RUBY_TONES: PerTone = ['#6E0F16', '#951A22', '#BE2A31', '#DD5A58', '#F7B0A8'];
const ONYX_TONES: PerTone = ['#08090C', '#15171C', '#272A31', '#434852', '#9BA3AF'];

const CHIP_FACE = '#F3E9DA';

const CHIP_RADIUS = 14.3;
const FACE_RADIUS = 12.2;

/** The notch at `eighth` round a chip, from the top: a block of its rim. */
function notch(eighth: number): string {
  const at = (radius: number, lean: number): string => {
    const angle = ((eighth + lean) * Math.PI) / 4;

    return `${(16 + Math.sin(angle) * radius).toFixed(1)},${(16 - Math.cos(angle) * radius).toFixed(1)}`;
  };

  return polygon([at(CHIP_RADIUS, -0.13), at(CHIP_RADIUS, 0.13), at(FACE_RADIUS, 0.13), at(FACE_RADIUS, -0.13)].join(' '));
}

const NOTCHES = [0, 1, 2, 3, 4, 5, 6, 7].map(notch);

/** A chip of `hue`, edged with `edge` and marked with `mark`, and the stone set in it: its facets by tone, the lightest last. */
function chip([hue, edge, mark]: readonly [string, string, string], tones: PerTone, facets: PerTone): PieceArt {
  return {
    hue,
    shapes: [
      filled(edge, oval(16, 16, 15.5)),
      filled(hue, oval(16, 16, CHIP_RADIUS)),
      filled(mark, ...NOTCHES),
      filled(CHIP_FACE, oval(16, 16, FACE_RADIUS)),
      ...facets.map((d, tone) => filled(itemAt(tones, tone, 'the tones of a stone'), d)),
    ],
  };
}

/** A brilliant seen from the side, for the white cards. */
export const DIAMOND = chip(['#D9DEE3', '#8896A3', '#8FA0AE'], DIAMOND_TONES, [
  'M19 12.6L23.7 11.3L18.2 23.7Z',
  'M14.2 9.4L18.3 8.2L19 12.6ZM15.4 13.7L19 12.6L18.2 23.7Z',
  'M11.7 14.7L14.2 9.4L15.4 13.7ZM18.3 8.2L23.7 11.3L19 12.6ZM7 16.1L11.7 14.7L18.2 23.7Z',
  'M7 16.1L9.9 10.6L11.7 14.7ZM15.4 13.7L14.2 9.4L19 12.6Z',
  'M9.9 10.6L14.2 9.4L11.7 14.7ZM11.7 14.7L15.4 13.7L18.2 23.7Z',
]);

/** An oval cut lying askew, for the blue cards. */
export const SAPPHIRE = chip(['#2A62A8', '#123A70', '#F3E9DA'], SAPPHIRE_TONES, [
  'M23.6 17.7L20.6 20.9L19.2 19.2L21.3 17ZM20.6 20.9L16.5 22.7L16.2 20.6L19.2 19.2Z',
  'M24.5 14.1L23.6 17.7L21.3 17L22 14.6ZM16.5 22.7L12.2 22.8L13.2 20.6L16.2 20.6ZM12.2 22.8L9 21L11 19.5L13.2 20.6ZM22 14.6L21.3 17L19 16.5L19.5 15.1ZM21.3 17L19.2 19.2L17.8 17.8L19 16.5ZM19.2 19.2L16.2 20.6L16.1 18.5L17.8 17.8ZM16.2 20.6L13.2 20.6L14.3 18.6L16.1 18.5ZM13.2 20.6L11 19.5L13 18L14.3 18.6Z',
  'M9 21L7.5 17.9L10 17.4L11 19.5ZM23 11L24.5 14.1L22 14.6L21 12.5ZM11 19.5L10 17.4L12.5 16.9L13 18ZM10 17.4L10.7 15L13 15.5L12.5 16.9ZM15.8 11.4L18.8 11.4L17.7 13.4L15.9 13.5ZM18.8 11.4L21 12.5L19 14L17.7 13.4ZM21 12.5L22 14.6L19.5 15.1L19 14Z',
  'M7.5 17.9L8.4 14.3L10.7 15L10 17.4ZM15.5 9.3L19.8 9.2L18.8 11.4L15.8 11.4ZM19.8 9.2L23 11L21 12.5L18.8 11.4ZM10.7 15L12.8 12.8L14.2 14.2L13 15.5ZM12.8 12.8L15.8 11.4L15.9 13.5L14.2 14.2ZM19.5 15.1L19 16.5L17.8 17.8L16.1 18.5L14.3 18.6L13 18L12.5 16.9L13 15.5L14.2 14.2L15.9 13.5L17.7 13.4L19 14Z',
  'M8.4 14.3L11.4 11.1L12.8 12.8L10.7 15ZM11.4 11.1L15.5 9.3L15.8 11.4L12.8 12.8ZM13 15.5L14.2 14.2L15.9 13.5L17.7 13.4L19 14L19.5 15.1Z',
]);

/** An octagon lying flat, for the green cards. */
export const EMERALD = chip(['#25834C', '#0F5129', '#F3E9DA'], EMERALD_TONES, [
  'M24.8 20L22 22.8L20.7 20.7L22.6 18.8ZM22 22.8L10 22.8L11.3 20.7L20.7 20.7Z',
  'M24.8 12L24.8 20L22.6 18.8L22.6 13.2ZM22.6 13.2L22.6 18.8L20.5 17.6L20.5 14.4ZM22.6 18.8L20.7 20.7L19.4 18.6L20.5 17.6ZM20.7 20.7L11.3 20.7L12.6 18.6L19.4 18.6Z',
  'M22 9.2L24.8 12L22.6 13.2L20.7 11.3ZM10 22.8L7.2 20L9.4 18.8L11.3 20.7ZM20.7 11.3L22.6 13.2L20.5 14.4L19.4 13.4ZM11.3 20.7L9.4 18.8L11.5 17.6L12.6 18.6ZM9.4 18.8L9.4 13.2L11.5 14.4L11.5 17.6Z',
  'M7.2 20L7.2 12L9.4 13.2L9.4 18.8ZM11.3 11.3L20.7 11.3L19.4 13.4L12.6 13.4ZM9.4 13.2L11.3 11.3L12.6 13.4L11.5 14.4ZM12.6 13.4L19.4 13.4L20.5 14.4L20.5 17.6L19.4 18.6L12.6 18.6L11.5 17.6L11.5 14.4Z',
  'M10 9.2L22 9.2L20.7 11.3L11.3 11.3ZM7.2 12L10 9.2L11.3 11.3L9.4 13.2ZM12.6 18.6L11.5 17.6L11.5 14.4L12.6 13.4Z',
]);

/** A square with its corners cut, for the red cards. */
export const RUBY = chip(['#BE2F33', '#7A151A', '#F3E9DA'], RUBY_TONES, [
  'M24 21.4L21.4 24L18.3 21.5L21.5 18.3ZM21.4 24L10.6 24L13.7 21.5L18.3 21.5Z',
  'M24 10.6L24 21.4L21.5 18.3L21.5 13.7ZM10.6 24L8 21.4L10.5 18.3L13.7 21.5ZM21.5 13.7L21.5 18.3L19.5 17.4L19.5 14.6ZM21.5 18.3L18.3 21.5L17.4 19.5L19.5 17.4ZM18.3 21.5L13.7 21.5L14.6 19.5L17.4 19.5ZM13.7 21.5L10.5 18.3L12.5 17.4L14.6 19.5Z',
  'M18.3 10.5L21.5 13.7L19.5 14.6L17.4 12.5ZM10.5 18.3L10.5 13.7L12.5 14.6L12.5 17.4Z',
  'M21.4 8L24 10.6L21.5 13.7L18.3 10.5ZM8 21.4L8 10.6L10.5 13.7L10.5 18.3ZM13.7 10.5L18.3 10.5L17.4 12.5L14.6 12.5ZM10.5 13.7L13.7 10.5L14.6 12.5L12.5 14.6ZM14.6 12.5L17.4 12.5L19.5 14.6L19.5 17.4L17.4 19.5L14.6 19.5L12.5 17.4L12.5 14.6Z',
  'M10.6 8L21.4 8L18.3 10.5L13.7 10.5ZM8 10.6L10.6 8L13.7 10.5L10.5 13.7ZM14.6 19.5L12.5 17.4L12.5 14.6L14.6 12.5Z',
]);

/** A rectangle lying askew, for the black cards. */
export const ONYX = chip(['#3A3A42', '#16161B', '#F3E9DA'], ONYX_TONES, [
  'M25.4 18.8L24.3 20.6L22.2 19L23 17.8ZM24.3 20.6L10.8 23.9L11.8 21.6L22.2 19Z',
  'M23 9.1L25.4 18.8L23 17.8L21.3 11.1ZM10.8 23.9L9 22.9L10.7 20.9L11.8 21.6ZM21.3 11.1L23 17.8L20.6 16.9L19.7 13ZM23 17.8L22.2 19L20.3 17.4L20.6 16.9ZM22.2 19L11.8 21.6L12.9 19.4L20.3 17.4ZM11.8 21.6L10.7 20.9L12.3 19L12.9 19.4Z',
  'M20.2 10.4L21.3 11.1L19.7 13L19.1 12.6ZM10.7 20.9L9 14.2L11.4 15.1L12.3 19ZM9 14.2L9.8 13L11.7 14.6L11.4 15.1Z',
  'M21.2 8.1L23 9.1L21.3 11.1L20.2 10.4ZM9 22.9L6.6 13.2L9 14.2L10.7 20.9ZM9.8 13L20.2 10.4L19.1 12.6L11.7 14.6ZM11.7 14.6L19.1 12.6L19.7 13L20.6 16.9L20.3 17.4L12.9 19.4L12.3 19L11.4 15.1Z',
  'M7.7 11.4L21.2 8.1L20.2 10.4L9.8 13ZM6.6 13.2L7.7 11.4L9.8 13L9 14.2ZM12.9 19.4L12.3 19L11.4 15.1L11.7 14.6Z',
]);

/** A noble under a crown. */
export const NOBLE: PieceArt = {
  ...tile('#4B2A63', '#B79AD0', [
    filled('#5B2F7E', 'M5.5 30.3c.2-6 3.5-9.3 7.5-10.3h6c4 1 7.3 4.3 7.5 10.3Z'),
    filled('#F6EBD8', 'M12.5 19.8L16 25.3l3.5-5.5-1-1.8h-5Z'),
    filled('#5A3825', 'M9.5 12c0 4.5-.3 7-1.5 8.8 1.7.8 3.3.5 4.5 0h7c1.2.5 2.8.8 4.5 0-1.2-1.8-1.5-4.3-1.5-8.8Z'),
    filled('#D9A37C', 'M13.8 17h4.4v3.5L16 22.5l-2.2-2Z'),
    filled('#EDBD97', 'M11.3 11.5h9.4V15a4.7 5.2 0 0 1-9.4 0Z'),
    drawn('#7A4A30', 0.9, 'M12.7 13.7h1.3M18 13.7h1.3M16 14.3v1.7M14.7 17.7c.8.5 1.8.5 2.6 0'),
    filled('#E8B02E', 'M9.8 12.3L8.4 5.2l4.1 2.7L16 3.5l3.5 4.4 4.1-2.7-1.4 7.1Z'),
    filled('#B97F14', 'M9.8 12.3l-.4-1.9h13.2l-.4 1.9Z'),
  ]),
  hue: '#8C5BA8',
};
