import type { PieceArt } from '@/ui/icons/pieces/piece';
import { box, drawn, filled, oval, tile } from '@/ui/icons/pieces/piece';

/* Qwixx's coloured dice, and the penalty boxes of its score sheet. */

/** The colours of a die: its face, its shaded edge and the light on its top. */
interface DieColors {
  readonly face: string;
  readonly edge: string;
  readonly light: string;
}

const PIPS = '#FFFFFF';
const PIP_RADIUS = 2.5;

/** A die showing pips at `places`, each a column and a row from 0 to 2. */
function die({ face, edge, light }: DieColors, places: readonly (readonly [number, number])[]): PieceArt {
  return {
    hue: face,
    shapes: [
      filled(edge, box(1, 1.5, 30, 30, 7)),
      filled(face, box(1, 0.5, 30, 29, 7)),
      drawn(light, 1.2, 'M4 7.5C4.6 5 6 3.6 8.5 3.2H21'),
      filled(PIPS, ...places.map(([column, row]) => oval(8.3 + column * 7.7, 7.3 + row * 7.7, PIP_RADIUS))),
    ],
  };
}

const TWO = [
  [0, 2],
  [2, 0],
] as const;
const THREE = [...TWO, [1, 1]] as const;
const FOUR = [...TWO, [0, 0], [2, 2]] as const;
const FIVE = [...FOUR, [1, 1]] as const;

/* Each die shows its own number, so that the colour is not all that tells two rows apart. */

/** The red row's die. */
export const RED_DIE = die({ face: '#E01F3D', edge: '#9C0F26', light: '#F77A8C' }, FIVE);
/** The yellow row's die. */
export const YELLOW_DIE = die({ face: '#F2B705', edge: '#B98500', light: '#FFE27A' }, THREE);
/** The green row's die. */
export const GREEN_DIE = die({ face: '#169C48', edge: '#0B6A2E', light: '#6FD293' }, TWO);
/** The blue row's die. */
export const BLUE_DIE = die({ face: '#1B5DB0', edge: '#0E3B78', light: '#73A6E6' }, FOUR);

const PENALTY_PLACES = [
  box(3.9, 3.9, 11.2, 11.2, 1.5),
  box(16.9, 3.9, 11.2, 11.2, 1.5),
  box(3.9, 16.9, 11.2, 11.2, 1.5),
  box(16.9, 16.9, 11.2, 11.2, 1.5),
];

/** The penalty boxes, two of them crossed out. */
export const PENALTY_BOXES = tile('#5F686F', '#C9CFD3', [
  filled('#FFFFFF', ...PENALTY_PLACES),
  drawn('#8D959C', 0.9, ...PENALTY_PLACES),
  drawn('#1B1B1B', 2.2, 'M6.2 6.2l6.4 6.6M12.8 6l-6.6 6.7M19.4 6.2l6.4 6.6M26 6l-6.6 6.7'),
]);
