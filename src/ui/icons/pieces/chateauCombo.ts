import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { box, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Château Combo's nine characters and its keys. */

/** The cards' colours, row by row. */
const CARD_COLORS = ['#6DC1E4', '#8DC64A', '#F29A3F', '#EE86A4', '#F4CF3E', '#6DC1E4', '#8DC64A', '#F29A3F', '#A272C4'] as const;

/** The character card at `place` in the tableau, counted row by row. */
function characterCard(color: string, place: number): PieceShape[] {
  const x = 3.7 + (place % 3) * 8.7;
  const y = 1.9 + Math.floor(place / 3) * 9.7;

  return [
    filled(color, box(x, y + 0.4, 7.2, 8.8, 1)),
    filled('#FFF3D6', box(x + 0.9, y + 7, 5.4, 1.5, 0.6)),
    filled('#3C2A3E', `M${x + 1.5} ${y + 6.5}c0-1.7.9-2.4 2.1-2.4s2.1.7 2.1 2.4Z`),
    filled('#FFDFC2', oval(x + 3.6, y + 3.1, 1.4)),
  ];
}

/** The nine cards of a tableau, three by three, each a character. */
export const TABLEAU: PieceArt = {
  hue: '#6DA7B8',
  shapes: [filled('#22404D', box(1.5, 0.3, 29, 31.4, 2.8)), filled('#4D7C8C', box(2.7, 1.5, 26.6, 29, 1.7)), ...CARD_COLORS.flatMap(characterCard)],
};

/** A key, its bow in three lobes. */
export const KEYS: PieceArt = {
  ...tile('#5E8490', '#D3E5E9', [
    filled(
      '#7E1A18',
      oval(7.8, 7.8, 4.3),
      oval(8.2, 13.3, 4.3),
      oval(13.3, 8.2, 4.3),
      polygon('11.4,14.9 14.9,11.4 28.4,24.9 24.9,28.4'),
      polygon('19.9,18.5 23.9,14.4 27.3,17.8 23.3,21.9'),
      polygon('23.3,21.9 26.6,18.5 30,21.9 26.7,25.3'),
      polygon('9.9,15.7 15.7,9.9 18.5,12.7 12.7,18.5')
    ),
    filled(
      '#DC4A40',
      oval(7.8, 7.8, 3.2),
      oval(8.2, 13.3, 3.2),
      oval(13.3, 8.2, 3.2),
      polygon('12.2,14.2 14.2,12.2 26.9,24.9 24.9,26.9'),
      polygon('20.7,19.3 23.9,16 25.8,17.8 22.5,21.1'),
      polygon('24.1,22.6 26.6,20.1 28.4,21.9 25.9,24.5'),
      polygon('11.5,15.7 15.7,11.5 17,12.7 12.7,17')
    ),
    filled('#7E1A18', oval(7.8, 7.8, 1.4), oval(8.2, 13.3, 1.4), oval(13.3, 8.2, 1.4)),
    drawn('#F9A79B', 0.9, 'M15.2 16.5L24.3 25.5'),
  ]),
  hue: '#D8453C',
};
