import { itemAt } from '@/lib/list';

/* The app's own drawings of Splendor's gems and nobles, in colour on a grid of 24; none is traced from the publisher's artwork. */

/** A drawing set in a token: the colour round it, and its shapes from back to front. */
export interface TokenArt {
  readonly rim: string;
  readonly shapes: readonly TokenShape[];
}

/** A shape of a drawing, as an SVG path. */
interface TokenShape {
  readonly fill: string;
  readonly d: string;
}

/** One value per tone of a stone, from its darkest facets to those light shines on. */
type PerTone = readonly [string, string, string, string, string];

/** The stones' tones: fixed, as the colour is what tells the cards apart. */
const DIAMOND_TONES: PerTone = ['#66788A', '#93A3B1', '#BCC8D2', '#DEE6EC', '#FFFFFF'];
const SAPPHIRE_TONES: PerTone = ['#0B2A66', '#123F93', '#1F5CC0', '#4C8AE3', '#A9CCFA'];
const EMERALD_TONES: PerTone = ['#0B4A2A', '#12693B', '#1D8C50', '#49B377', '#A8E3BF'];
const RUBY_TONES: PerTone = ['#6E0F16', '#951A22', '#BE2A31', '#DD5A58', '#F7B0A8'];
const ONYX_TONES: PerTone = ['#120D0B', '#231A16', '#382B25', '#54433A', '#927F73'];

/** The colour of each kind of card, round its token. */
const DIAMOND_RIM = '#D9DEE3';
const SAPPHIRE_RIM = '#2F6690';
const EMERALD_RIM = '#2F7D4C';
const RUBY_RIM = '#B23A3A';
const ONYX_RIM = '#2B2F36';

/** The noble's own colours. */
const NOBLE_RIM = '#8C5BA8';
const ROBE = '#5B2F7E';
const COLLAR = '#F6EBD8';
const HAIR = '#5A3825';
const NECK = '#D9A37C';
const FACE = '#EDBD97';
const GOLD = '#E8B02E';
const GOLD_SHADE = '#B97F14';

/** A stone from the facets of each tone; the lightest come last, over the centre they shine on. */
function stone(rim: string, tones: PerTone, facets: PerTone): TokenArt {
  return { rim, shapes: facets.map((d, tone) => ({ fill: itemAt(tones, tone, 'the tones of a stone'), d })) };
}

/** A brilliant seen from the side, for the white cards. */
export const DIAMOND = stone(DIAMOND_RIM, DIAMOND_TONES, [
  'M15.8 7.8L21.6 6.1L14.8 21.6Z',
  'M9.7 3.8L14.9 2.3L15.8 7.8ZM11.2 9.1L15.8 7.8L14.8 21.6Z',
  'M6.6 10.4L9.7 3.8L11.2 9.1ZM14.9 2.3L21.6 6.1L15.8 7.8ZM0.8 12.1L6.6 10.4L14.8 21.6Z',
  'M0.8 12.1L4.4 5.3L6.6 10.4ZM11.2 9.1L9.7 3.8L15.8 7.8Z',
  'M4.4 5.3L9.7 3.8L6.6 10.4ZM6.6 10.4L11.2 9.1L14.8 21.6Z',
]);

/** An oval cut lying askew, for the blue cards. */
export const SAPPHIRE = stone(SAPPHIRE_RIM, SAPPHIRE_TONES, [
  'M21.5 14.1L17.8 18.1L16 16L18.6 13.3ZM17.8 18.1L12.6 20.4L12.3 17.7L16 16Z',
  'M22.6 9.6L21.5 14.1L18.6 13.3L19.5 10.2ZM12.6 20.4L7.3 20.5L8.5 17.8L12.3 17.7ZM7.3 20.5L3.2 18.3L5.7 16.4L8.5 17.8ZM19.5 10.2L18.6 13.3L15.8 12.6L16.4 10.9ZM18.6 13.3L16 16L14.3 14.2L15.8 12.6ZM16 16L12.3 17.7L12.1 15.1L14.3 14.2ZM12.3 17.7L8.5 17.8L9.9 15.3L12.1 15.1ZM8.5 17.8L5.7 16.4L8.3 14.5L9.9 15.3Z',
  'M3.2 18.3L1.4 14.4L4.5 13.8L5.7 16.4ZM20.8 5.7L22.6 9.6L19.5 10.2L18.3 7.6ZM5.7 16.4L4.5 13.8L7.6 13.1L8.3 14.5ZM4.5 13.8L5.4 10.7L8.2 11.4L7.6 13.1ZM11.7 6.3L15.5 6.2L14.1 8.7L11.9 8.9ZM15.5 6.2L18.3 7.6L15.7 9.5L14.1 8.7ZM18.3 7.6L19.5 10.2L16.4 10.9L15.7 9.5Z',
  'M1.4 14.4L2.5 9.9L5.4 10.7L4.5 13.8ZM11.4 3.6L16.7 3.5L15.5 6.2L11.7 6.3ZM16.7 3.5L20.8 5.7L18.3 7.6L15.5 6.2ZM5.4 10.7L8 8L9.7 9.8L8.2 11.4ZM8 8L11.7 6.3L11.9 8.9L9.7 9.8ZM16.4 10.9L15.8 12.6L14.3 14.2L12.1 15.1L9.9 15.3L8.3 14.5L7.6 13.1L8.2 11.4L9.7 9.8L11.9 8.9L14.1 8.7L15.7 9.5Z',
  'M2.5 9.9L6.2 5.9L8 8L5.4 10.7ZM6.2 5.9L11.4 3.6L11.7 6.3L8 8ZM8.2 11.4L9.7 9.8L11.9 8.9L14.1 8.7L15.7 9.5L16.4 10.9Z',
]);

/** An octagon lying flat, for the green cards. */
export const EMERALD = stone(EMERALD_RIM, EMERALD_TONES, [
  'M23 17L19.5 20.5L17.9 17.9L20.3 15.5ZM19.5 20.5L4.5 20.5L6.1 17.9L17.9 17.9Z',
  'M23 7L23 17L20.3 15.5L20.3 8.5ZM20.3 8.5L20.3 15.5L17.6 14L17.6 10ZM20.3 15.5L17.9 17.9L16.3 15.3L17.6 14ZM17.9 17.9L6.1 17.9L7.7 15.3L16.3 15.3Z',
  'M19.5 3.5L23 7L20.3 8.5L17.9 6.1ZM4.5 20.5L1 17L3.7 15.5L6.1 17.9ZM17.9 6.1L20.3 8.5L17.6 10L16.3 8.7ZM6.1 17.9L3.7 15.5L6.4 14L7.7 15.3ZM3.7 15.5L3.7 8.5L6.4 10L6.4 14Z',
  'M1 17L1 7L3.7 8.5L3.7 15.5ZM6.1 6.1L17.9 6.1L16.3 8.7L7.7 8.7ZM3.7 8.5L6.1 6.1L7.7 8.7L6.4 10ZM7.7 8.7L16.3 8.7L17.6 10L17.6 14L16.3 15.3L7.7 15.3L6.4 14L6.4 10Z',
  'M4.5 3.5L19.5 3.5L17.9 6.1L6.1 6.1ZM1 7L4.5 3.5L6.1 6.1L3.7 8.5ZM7.7 15.3L6.4 14L6.4 10L7.7 8.7Z',
]);

/** A square with its corners cut, for the red cards. */
export const RUBY = stone(RUBY_RIM, RUBY_TONES, [
  'M22 18.8L18.8 22L14.9 18.9L18.9 14.9ZM18.8 22L5.2 22L9.1 18.9L14.9 18.9Z',
  'M22 5.2L22 18.8L18.9 14.9L18.9 9.1ZM5.2 22L2 18.8L5.1 14.9L9.1 18.9ZM18.9 9.1L18.9 14.9L16.4 13.8L16.4 10.2ZM18.9 14.9L14.9 18.9L13.8 16.4L16.4 13.8ZM14.9 18.9L9.1 18.9L10.2 16.4L13.8 16.4ZM9.1 18.9L5.1 14.9L7.6 13.8L10.2 16.4Z',
  'M14.9 5.1L18.9 9.1L16.4 10.2L13.8 7.6ZM5.1 14.9L5.1 9.1L7.6 10.2L7.6 13.8Z',
  'M18.8 2L22 5.2L18.9 9.1L14.9 5.1ZM2 18.8L2 5.2L5.1 9.1L5.1 14.9ZM9.1 5.1L14.9 5.1L13.8 7.6L10.2 7.6ZM5.1 9.1L9.1 5.1L10.2 7.6L7.6 10.2ZM10.2 7.6L13.8 7.6L16.4 10.2L16.4 13.8L13.8 16.4L10.2 16.4L7.6 13.8L7.6 10.2Z',
  'M5.2 2L18.8 2L14.9 5.1L9.1 5.1ZM2 5.2L5.2 2L9.1 5.1L5.1 9.1ZM10.2 16.4L7.6 13.8L7.6 10.2L10.2 7.6Z',
]);

/** A rectangle lying askew, for the black cards. */
export const ONYX = stone(ONYX_RIM, ONYX_TONES, [
  'M23.7 15.5L22.4 17.7L19.8 15.7L20.7 14.3ZM22.4 17.7L5.5 21.9L6.8 19L19.8 15.7Z',
  'M20.7 3.4L23.7 15.5L20.7 14.3L18.6 5.9ZM5.5 21.9L3.3 20.6L5.4 18.1L6.8 19ZM18.6 5.9L20.7 14.3L17.8 13.1L16.6 8.3ZM20.7 14.3L19.8 15.7L17.4 13.8L17.8 13.1ZM19.8 15.7L6.8 19L8.1 16.2L17.4 13.8ZM6.8 19L5.4 18.1L7.4 15.7L8.1 16.2Z',
  'M17.2 5L18.6 5.9L16.6 8.3L15.9 7.8ZM5.4 18.1L3.3 9.7L6.2 10.9L7.4 15.7ZM3.3 9.7L4.2 8.3L6.6 10.2L6.2 10.9Z',
  'M18.5 2.1L20.7 3.4L18.6 5.9L17.2 5ZM3.3 20.6L0.3 8.5L3.3 9.7L5.4 18.1ZM4.2 8.3L17.2 5L15.9 7.8L6.6 10.2ZM6.6 10.2L15.9 7.8L16.6 8.3L17.8 13.1L17.4 13.8L8.1 16.2L7.4 15.7L6.2 10.9Z',
  'M1.6 6.3L18.5 2.1L17.2 5L4.2 8.3ZM0.3 8.5L1.6 6.3L4.2 8.3L3.3 9.7ZM8.1 16.2L7.4 15.7L6.2 10.9L6.6 10.2Z',
]);

/** A noble under a crown. */
export const NOBLE: TokenArt = {
  rim: NOBLE_RIM,
  shapes: [
    { fill: ROBE, d: 'M2.5 23c.3-4.6 3.2-6.8 6.5-7.5h6c3.3.7 6.2 2.9 6.5 7.5Z' },
    { fill: COLLAR, d: 'M8.5 15.5 12 20l3.5-4.5-1-1.5h-5Z' },
    { fill: HAIR, d: 'M6.3 8.5c0 4-.3 6.5-1.3 8 1.5.8 3 .5 4 0h6c1 .5 2.5.8 4 0-1-1.5-1.3-4-1.3-8Z' },
    { fill: NECK, d: 'M10 13h4v3l-2 1.8-2-1.8Z' },
    { fill: FACE, d: 'M7.8 8h8.4v3a4.2 4.7 0 0 1-8.4 0Z' },
    { fill: GOLD, d: 'M6.5 8.8 5.3 2.5l3.6 2.4L12 1l3.1 3.9 3.6-2.4-1.2 6.3Z' },
    { fill: GOLD_SHADE, d: 'M6.5 8.8l-.3-1.6h11.6l-.3 1.6Z' },
  ],
};
