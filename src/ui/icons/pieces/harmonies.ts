import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { box, card, drawn, filled, hexTile, oval, polygon } from '@/ui/icons/pieces/piece';

/* Harmonies' wooden tokens, stacked on a cell of the player's board, and what the animals bring. */

/** The colours of a wooden token: its top, the light on its edge, the ring cut in it, and its side. */
interface WoodColors {
  readonly top: string;
  readonly light: string;
  readonly ring: string;
  readonly side: string;
}

const GREY: WoodColors = { top: '#8C949B', light: '#C3CACF', ring: '#656D74', side: '#4B5258' };
const BROWN: WoodColors = { top: '#8A5A37', light: '#BC8A60', ring: '#68401F', side: '#4E2F18' };
const GREEN: WoodColors = { top: '#8DB63A', light: '#C6E27B', ring: '#648522', side: '#4A6416' };
const RED: WoodColors = { top: '#D63A45', light: '#F58088', ring: '#A8222E', side: '#7E1620' };
const YELLOW: WoodColors = { top: '#F3BE33', light: '#FFE28A', ring: '#C98F14', side: '#99690A' };
const BLUE: WoodColors = { top: '#2F9DB5', light: '#7FD0E0', ring: '#1A7388', side: '#0F5364' };

const TOKEN_HEIGHT = 4.2;

/** A cell of the board, in sand, with what stands on it; `hue` is theirs. */
const cell = (hue: string, shapes: readonly PieceShape[]): PieceArt => ({ ...hexTile('#B48E5C', '#EAD3A4', shapes), hue });

/** Where a token stands: the centre of its top, its radius and its height. */
interface Stand {
  readonly x: number;
  readonly y: number;
  readonly rx?: number;
  readonly height?: number;
}

/** A token seen from a little above. */
function token({ top, light, ring, side }: WoodColors, { x, y, rx = 8.5, height = TOKEN_HEIGHT }: Stand): PieceShape[] {
  const ry = rx * 0.42;

  return [
    filled(side, oval(x, y + height, rx, ry), box(x - rx, y, 2 * rx, height)),
    filled(top, oval(x, y, rx, ry)),
    drawn(light, 0.8, `M${x - rx + 0.4} ${y}a${rx - 0.4} ${ry - 0.4} 0 0 0 ${2 * rx - 0.8} 0`),
    drawn(ring, 1, oval(x, y, rx * 0.62, ry * 0.6)),
  ];
}

/** Tokens piled up from the lowest, on a cell. */
function pile(hue: string, colors: readonly WoodColors[]): PieceArt {
  const lowest = 13.9 + ((colors.length - 1) * TOKEN_HEIGHT) / 2;

  return cell(
    hue,
    colors.flatMap((wood, height) => token(wood, { x: 16, y: lowest - height * TOKEN_HEIGHT }))
  );
}

/** A tree: green on two brown ones. */
export const TREE_PILE = pile(GREEN.top, [BROWN, BROWN, GREEN]);
/** A mountain: three grey ones. */
export const MOUNTAIN_PILE = pile(GREY.top, [GREY, GREY, GREY]);
/** A building: red on a grey one. */
export const BUILDING_PILE = pile(RED.top, [GREY, RED]);

/** A field: yellow tokens side by side. */
export const FIELD_TOKENS = cell(YELLOW.top, [
  ...token(YELLOW, { x: 16, y: 9, rx: 5.6 }),
  ...token(YELLOW, { x: 10.1, y: 16, rx: 5.6 }),
  ...token(YELLOW, { x: 21.9, y: 16, rx: 5.6 }),
]);

/** Water: blue tokens running on. */
export const WATER_TOKENS = cell(BLUE.top, [
  ...token(BLUE, { x: 13.5, y: 8, rx: 5.6 }),
  ...token(BLUE, { x: 21.6, y: 12.5, rx: 5.6 }),
  ...token(BLUE, { x: 13, y: 18, rx: 5.6 }),
]);

/** A wooden cube of `side`, its front foot at (x, y). */
function cube(x: number, y: number, side: number, [top, left, right]: readonly [string, string, string]): PieceShape[] {
  const at = (...points: readonly (readonly [number, number])[]): string =>
    polygon(points.map(([dx, dy]) => `${x + dx * side},${y + dy * side}`).join(' '));

  return [
    filled(top, at([0, -1], [1, -1.5], [0, -2], [-1, -1.5])),
    filled(left, at([0, -1], [-1, -1.5], [-1, -0.5], [0, 0])),
    filled(right, at([0, -1], [1, -1.5], [1, -0.5], [0, 0])),
  ];
}

/** An animal card, its scale of points and its cube. */
export const ANIMAL_CARD = card('#F4C56A', [
  filled('#FFF2C4', oval(9.5, 7, 2.8)),
  filled('#E8743B', 'M3.8 15c5-4 10 1 14-2s7.4-3 10.4-2v15.7a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
  filled('#7A3A24', 'M3.8 24c6-3 15.4-1 24.4-4v8.7a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
  filled('#FFE9C7', 'M8.3 23.5c-.6-2.7-.3-4.7.8-6.6l-1.5-5.4 3.7 2.7 1.7.1 3-3.2-.1 5.6c.5 1.5 0 2.7-1 3.6 1.5.7 2.4 1.8 2.7 3.2Z'),
  filled('#C2572C', polygon('8.6,12.8 10.6,14.4 9.4,16'), polygon('15,12.6 13.5,14.4 14.9,15.7')),
  filled('#2A1710', oval(10.7, 17.5, 0.7), oval(13.8, 17.5, 0.7), oval(12.3, 19.6, 0.9, 0.7)),
  ...cube(20.8, 28.6, 5.3, ['#FFB65C', '#F28A1E', '#C4650B']),
]);

/** The stack a sanctuary asks for, from the lowest token. */
const SANCTUARY_STACK = [GREY, GREY, BLUE, BLUE] as const;

/** A sanctuary tile, its top cut like a cloud: a waterfall, and the stack it asks for at its foot. */
export const SANCTUARY_TILE: PieceArt = {
  hue: '#4FA3C4',
  shapes: [
    filled(
      '#12304A',
      'M4 29V9.5C4 6 6.5 4 9.5 4.3 11 1.5 14 .3 17 .6c3 .3 4.5 2 5.5 3.7 3.5-.5 5.5 2 5.5 5V29a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 29Z'
    ),
    filled(
      '#A6DDEE',
      'M5.2 29V9.7c0-3 2-4.5 5-4.2C11.5 2.8 14 1.6 17 1.8c2.5.2 4 1.7 4.8 3.8 3-.5 5 1.4 5 3.9V29a1.3 1.3 0 0 1-1.3 1.3h-19A1.3 1.3 0 0 1 5.2 29Z'
    ),
    filled('#1F4F73', 'M5.2 10.5l3-1.5 3 1.5v11h-6ZM26.8 10l-3-1.5-3.3 2v11h6.3Z'),
    filled('#3B7FA3', 'M5.2 13l1.8-1 1.3 9.5H5.2ZM26.8 12.5l-1.8-1-1.5 10h3.3Z'),
    filled('#FFFFFF', 'M10.5 11c3.3-1.3 7.2-1.3 10.5 0v11h-10.5Z'),
    drawn('#8CD0E6', 1.1, 'M12.7 12.5v6M15.7 11.8v3.5M18.7 12.5v6.5'),
    filled('#3FA7CB', 'M5.2 20.5c3.5-1.3 5 1 8 .4s5-1.3 7.6-.4 4 .6 6 0V29a1.3 1.3 0 0 1-1.3 1.3h-19A1.3 1.3 0 0 1 5.2 29Z'),
    drawn('#D6F1FA', 1, 'M6.5 23.5c1.2-.7 2.4-.7 3.5 0M22.5 23.5c1.2-.7 2.2-.7 3.3 0M6.5 27.5c1.2-.7 2.2-.7 3.2 0'),
    filled('#EAD3A4', polygon('12.5,27 16,24.3 23,24.3 26.3,27 23,29.7 16,29.7')),
    ...SANCTUARY_STACK.flatMap((wood, index) => token(wood, { x: 19.4, y: 24 - 2.7 * index, rx: 5, height: 2.7 })),
  ],
};

/** A whisper's cube on a cell. */
export const WHISPER_CUBE = cell('#8C6CC4', [filled('#C9AE78', oval(16, 22.5, 9.5, 3)), ...cube(16, 24.5, 8, ['#D9C8F5', '#A488DB', '#7A5BB8'])]);
