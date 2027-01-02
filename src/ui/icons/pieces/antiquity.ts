import type { PieceArt, PieceShape } from '@/ui/icons/pieces/piece';
import { laurel } from '@/ui/icons/pieces/laurel';
import { box, card, drawn, filled, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* The cards, coins and tokens of 7 Wonders and 7 Wonders Duel. */

const BLACK_EDGE = '#14171B';
const GOLD = '#F0C14B';
const GOLD_SHADE = '#A87716';
const MARBLE = '#F5EBD6';
const MARBLE_SHADE = '#CDB892';

/** An Age card of `color`: its symbol above, its picture on the ground of `sky` below. */
function ageCard(color: string, light: string, sky: string, symbol: readonly PieceShape[], picture: readonly PieceShape[]): PieceArt {
  return card(color, [
    filled(light, 'M5.5 1.6h13.3L3.8 14.5V3.3a1.7 1.7 0 0 1 1.7-1.7Z'),
    filled(sky, 'M3.8 18.5h24.4v10.2a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
    ...picture,
    ...symbol,
  ]);
}

/** A civic building: a laurel over a temple front. */
export const BLUE_CARD = ageCard(
  '#1E78C2',
  '#3C93DA',
  '#BFE3F7',
  [...laurel('#F1FADB', 16, 10.3, 5.4), drawn('#FFFFFF', 1.7, 'M17.9 7.6h-3l-.3 2.6c1-.7 3.5-.6 3.5 1.4 0 2.1-2.6 2.4-3.8 1.2')],
  [
    filled(MARBLE, polygon('5.5,23 16,19 26.5,23'), box(7, 23, 3, 5.5), box(14.5, 23, 3, 5.5), box(22, 23, 3, 5.5), box(5.5, 28, 21, 2.4)),
    filled(MARBLE_SHADE, box(6.5, 22.7, 19, 0.9), box(10, 23.6, 1, 4.4), box(17.5, 23.6, 1, 4.4), box(25, 23.6, 1, 4.4)),
  ]
);

/** A commercial building: a coin over a stall. */
export const YELLOW_CARD = ageCard(
  '#F2AE1C',
  '#FFC94F',
  '#FBE9BF',
  [
    filled('#8A5708', oval(16, 10, 6.7)),
    filled('#FFE08A', oval(16, 9.4, 6.4)),
    filled('#DFA323', oval(16, 9.4, 4.9)),
    drawn('#6B4208', 1.8, 'M13.9 7.1c.9-1.2 4.2-1.1 4.3.9.1 1.2-1.2 1.7-2.3 1.7 1.3 0 2.7.6 2.6 2-.2 2-3.7 2.2-4.8.8'),
  ],
  [
    filled('#8C5223', box(5.8, 22, 2, 8.4), box(24.2, 22, 2, 8.4), box(5.8, 26, 20.4, 2)),
    filled('#E07B2E', oval(11, 25.3, 1.7), oval(14.3, 25.3, 1.7)),
    filled('#6FA83A', oval(18, 25.3, 1.7), oval(21.3, 25.3, 1.7)),
    filled(
      '#FFF6E0',
      'M4.8 18.5h22.4v3.3a2.24 1.9 0 0 1-4.48 0 2.24 1.9 0 0 1-4.48 0 2.24 1.9 0 0 1-4.48 0 2.24 1.9 0 0 1-4.48 0 2.24 1.9 0 0 1-4.48 0Z'
    ),
    filled('#D5392F', ...[4.8, 13.76, 22.72].map((x) => `M${x} 18.5h4.48v3.3a2.24 1.9 0 0 1-4.48 0Z`)),
  ]
);

/** The compass of the geometers, one of the three signs of science. */
const COMPASS = 'M16 3.3v2.4M16 6l-5.6 10M16 6l5.6 10M11.8 13c2.5 1.5 5.9 1.5 8.4 0';

/** A scientific building: a compass over an open book. */
export const GREEN_CARD = ageCard(
  '#15994F',
  '#36B56C',
  '#CDEBCF',
  [drawn('#0A5429', 3.6, COMPASS), drawn('#FBF2CF', 2, COMPASS), filled('#FBF2CF', oval(16, 6.2, 2)), filled('#0A5429', oval(16, 6.2, 0.8))],
  [
    filled('#7A4A22', 'M5.5 21.8c3.5-1.3 7.5-1 10.5 1 3-2 7-2.3 10.5-1v7.4c-3.5-1-7.5-.7-10.5.8-3-1.5-7-1.8-10.5-.8Z'),
    filled('#FFF9E6', 'M6.7 21.3c3.1-.9 6.5-.5 9.3 1.5 2.8-2 6.2-2.4 9.3-1.5v6.5c-3.1-.7-6.5-.3-9.3 1.2-2.8-1.5-6.2-1.9-9.3-1.2Z'),
    drawn(
      '#C4B48C',
      0.9,
      'M16 22.9v6M8.7 23.6c1.8-.3 3.5 0 5.2.8M8.7 25.8c1.8-.3 3.5 0 5.2.8M23.3 23.6c-1.8-.3-3.5 0-5.2.8M23.3 25.8c-1.8-.3-3.5 0-5.2.8'
    ),
  ]
);

/** A guild: the cards it counts, over its hall. */
export const PURPLE_CARD = ageCard(
  '#7A4BA6',
  '#9567C0',
  '#E3D1F1',
  [
    filled(BLACK_EDGE, box(5.5, 4.6, 6.4, 10, 1.1), box(12.8, 4.6, 6.4, 10, 1.1), box(20.1, 4.6, 6.4, 10, 1.1)),
    filled('#9A5C34', box(6.4, 5.5, 4.6, 8.2, 0.5)),
    filled('#B4BCC2', box(13.7, 5.5, 4.6, 8.2, 0.5)),
    filled('#2C86CF', box(21, 5.5, 4.6, 8.2, 0.5)),
    filled('#FFFFFF', box(7.3, 9.4, 2.8, 3.4, 0.3), box(14.6, 9.4, 2.8, 3.4, 0.3), box(21.9, 9.4, 2.8, 3.4, 0.3)),
  ],
  [
    filled('#F9F4FD', 'M6.5 30.4v-5.2c0-3.5 4.3-5.8 9.5-5.8s9.5 2.3 9.5 5.8v5.2Z'),
    filled('#8759B0', 'M13.3 30.4v-2.9a2.7 2.7 0 0 1 5.4 0v2.9Z', box(8.5, 26, 2.4, 2.8, 0.4), box(21.1, 26, 2.4, 2.8, 0.4)),
    filled(GOLD, box(6, 23.5, 20, 1.3)),
  ]
);

/** One of the swords crossed behind the shield, its point up on the side `mirror` gives. */
function sword(mirror: 1 | -1): PieceShape[] {
  const at = (x: number, y: number): string => `${16 + mirror * x} ${y}`;

  return [
    filled('#E4EAED', `M${at(-9.7, 2.9)}L${at(-6.4, 3.8)}L${at(6.4, 16.6)}L${at(4.1, 18.9)}L${at(-8.7, 6.1)}Z`),
    drawn(GOLD, 1.7, `M${at(3.3, 20)}L${at(7.7, 15.6)}`),
  ];
}

/** A military building: a shield over crossed swords, above a rampart. */
export const RED_CARD = ageCard(
  '#C4282D',
  '#DE4A4C',
  '#F3CDB0',
  [
    ...sword(1),
    ...sword(-1),
    filled('#5E0D12', oval(16, 11.3, 6.6)),
    filled('#E4575A', oval(16, 11.3, 5.5)),
    filled('#FBDDD2', 'M16 5.8a5.5 5.5 0 0 1 5.5 5.5H16ZM16 16.8a5.5 5.5 0 0 1-5.5-5.5H16Z'),
    filled('#5E0D12', oval(16, 11.3, 1.9)),
    filled(GOLD, oval(16, 11.3, 1)),
  ],
  [
    filled(
      '#8B8078',
      'M5.5 30.4h21a1.7 1.7 0 0 0 1.7-1.7v-6.2h-3.3v2.2h-3.5v-2.2h-3.5v2.2h-3.8v-2.2h-3.5v2.2H7.1v-2.2H3.8v6.2a1.7 1.7 0 0 0 1.7 1.7Z'
    ),
    filled('#5B524C', 'M13.6 30.4v-1.7a2.4 2.4 0 0 1 4.8 0v1.7Z'),
  ]
);

/** The pyramids at sunset, over `y`. */
const pyramids = (y: number): PieceShape[] => [
  filled('#FFE7A3', oval(21.5, y - 10.5, 3)),
  filled('#8C4A20', polygon(`17,${y} 22.5,${y - 8} 28.5,${y}`), polygon(`3,${y} 12,${y - 13} 21.5,${y}`)),
  filled('#F0B356', polygon(`17,${y} 22.5,${y - 8} 22,${y}`), polygon(`3,${y} 12,${y - 13} 12.5,${y}`)),
];

/** A player's wonder board and its three stages. */
export const WONDER_BOARD: PieceArt = {
  hue: '#D9793A',
  shapes: [
    filled(BLACK_EDGE, box(0.3, 3, 31.4, 26, 3)),
    filled('#E98B3F', box(1.6, 4.3, 28.8, 23.4, 1.7)),
    filled('#F4B257', box(1.6, 12.5, 28.8, 9)),
    ...pyramids(21.5),
    filled('#3B2415', 'M1.6 21.3h28.8V26a1.7 1.7 0 0 1-1.7 1.7H3.3A1.7 1.7 0 0 1 1.6 26Z'),
    filled('#C99A57', box(3.3, 22.5, 7.4, 4, 0.7), box(12.3, 22.5, 7.4, 4, 0.7), box(21.3, 22.5, 7.4, 4, 0.7)),
    filled('#3F8A3A', oval(7, 24.4, 1.3), oval(16, 24.4, 1.3), oval(25, 24.4, 1.3)),
  ],
};

/** One of Duel's wonder cards, its points in a laurel at the side. */
export const WONDER_CARD: PieceArt = {
  hue: '#C99A3A',
  shapes: [
    filled(BLACK_EDGE, box(0.3, 3, 31.4, 26, 3)),
    filled('#F2B84B', box(1.6, 4.3, 28.8, 23.4, 1.7)),
    filled('#FFF0BE', oval(12.5, 9.5, 2.6)),
    filled('#8C4A20', polygon('1.6,23.5 8.3,11.5 16.5,23.5')),
    filled('#FFE0A0', polygon('1.6,23.5 8.3,11.5 9,23.5')),
    filled('#C98A36', 'M1.6 23.3h15v4.4H3.3a1.7 1.7 0 0 1-1.7-1.7Z'),
    filled('#4E3018', 'M15.5 4.3h13.2a1.7 1.7 0 0 1 1.7 1.7v20a1.7 1.7 0 0 1-1.7 1.7H15.5Z'),
    ...laurel('#CFE8A8', 23, 16.5, 5),
    drawn('#FFFFFF', 1.6, 'M21.6 19.3c2.2-.3 3.2-1.9 3.2-3.9a1.75 1.75 0 1 0-1.75 1.75c1 0 1.75-.8 1.75-1.75'),
  ],
};

/** A coin of `metal` centred on (x, y), its value drawn from there by `value`. */
function coin([metal, shade, ink]: readonly [string, string, string], x: number, y: number, value: string): PieceShape[] {
  return [
    filled(shade, oval(x, y + 0.8, 7.2)),
    filled(metal, oval(x, y, 7.2)),
    drawn(shade, 0.9, oval(x, y, 5.6)),
    drawn(ink, 1.7, `M${x} ${y}${value}`),
  ];
}

/** A gold coin worth 3 centred on (x, y). */
const goldCoin = (x: number, y: number): PieceShape[] =>
  coin([GOLD, GOLD_SHADE, '#6B470A'], x, y, 'm-1.9-2.4c.7-.9 3.3-.9 3.5.8.1 1.1-1 1.6-1.9 1.6 1 0 2.2.5 2.1 1.8-.2 1.7-2.9 1.8-3.9.8');

/** A silver coin worth 1 centred on (x, y). */
const silverCoin = (x: number, y: number): PieceShape[] => coin(['#CFD5DA', '#78828A', '#3D464D'], x, y, 'm-1.3-1.9l1.5-1.2v6.4');

/** The coins of 7 Wonders, worth 3 and 1. */
export const TREASURY_COINS: PieceArt = { ...tile('#123F42', '#2A7073', [...silverCoin(20.5, 19.8), ...goldCoin(11.5, 12)]), hue: '#D8A936' };

/** The coins of Duel, which adds a bronze one worth 6. */
export const DUEL_COINS: PieceArt = {
  ...tile('#123F42', '#2A7073', [
    ...coin(['#C9774A', '#6E3517', '#4A200B'], 21, 10.2, 'm1.5-2.8c-2.5.4-3.7 2.2-3.7 4.3a2.1 2.1 0 1 0 2.1-2.1c-1.2 0-2.1.9-2.1 2.1'),
    ...silverCoin(21, 21.2),
    ...goldCoin(10.7, 15.7),
  ]),
  hue: '#D8A936',
};

/** A progress token: a laurel in a green ring. */
export const PROGRESS_TOKEN: PieceArt = {
  hue: '#1E9A58',
  shapes: [
    filled('#0B5F33', oval(16, 16, 15.5)),
    filled('#1E9A58', oval(16, 16, 14.3)),
    filled('#F3E9CC', oval(16, 16, 11)),
    ...laurel('#2F8F45', 16, 16.6, 6.4),
    drawn('#3A2A1A', 2.2, 'M14 13.3h4.2l-2.5 6.4'),
  ],
};

/** A grand temple's card: the three temples its band counts, over a golden one. */
export const TEMPLE_CARD = card('#33439F', [
  filled('#8FD0EE', 'M3.8 12.3h24.4v16.4a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
  filled('#B9CCF7', ...[5.3, 12.7, 20.1].map((x) => box(x, 3.2, 6.6, 7.8, 1))),
  filled('#4A63C4', ...[6.3, 13.7, 21.1].map((x) => box(x, 4.2, 4.6, 5.8, 0.4))),
  filled('#E9F3CF', ...[8.6, 16, 23.4].map((x) => oval(x, 7.1, 1.5))),
  filled(
    '#F4C64F',
    polygon('5,19.5 16,13 27,19.5'),
    box(6.3, 19.5, 19.4, 1.7),
    box(7.2, 21.2, 3, 5.6),
    box(14.5, 21.2, 3, 5.6),
    box(21.8, 21.2, 3, 5.6),
    box(5.5, 26.8, 21, 1.6)
  ),
  filled('#B97F16', box(6.3, 20.6, 19.4, 0.8), box(10.2, 21.4, 1, 5.4), box(17.5, 21.4, 1, 5.4), oval(16, 17, 1.3)),
  filled('#DDA93A', 'M3.8 28.2h24.4v.5a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
]);

/** A divinity's card: Zeus and his lightning, over the torch of the Greek mythology. */
export const DIVINITY_CARD = card('#3B93D0', [
  filled('#7CC0EC', 'M3.8 9.5c3-1.5 5.5-.5 6.5 1.5 3-1 5 .5 5.5 3h12.4v14.7a1.7 1.7 0 0 1-1.7 1.7h-21a1.7 1.7 0 0 1-1.7-1.7Z'),
  filled('#F7D34A', polygon('25.5,2.8 19.8,10.2 23,10.2 20.5,16.5 27.3,8.3 24,8.3 27.3,2.8')),
  filled('#DCE8F1', 'M5 30.4c0-7.5 2.5-12 7.5-13.4h5c5 1.4 8.5 5.9 8.5 13.4Z'),
  filled('#F0C49A', 'M17.5 17c5 1.4 8.5 5.9 8.5 13.4h-5.5c.3-5-.8-9.5-3-13.4Z'),
  filled('#FFFFFF', oval(13.5, 8.7, 5.7, 5.5)),
  filled('#FFFFFF', 'M8 10c-.8 4.5 1.5 9 5.5 10.3C17.5 19 19.8 14.5 19 10Z'),
  filled('#F0C49A', 'M10 8.5c0-2 1.5-3 3.5-3s3.5 1 3.5 3v2.7c-1-.7-2.3-.9-3.5-.2-1.2-.7-2.5-.5-3.5.2Z'),
  filled('#22344A', oval(12, 8.7, 0.6), oval(15, 8.7, 0.6)),
  drawn('#C9D6E0', 0.9, 'M11.7 13.2c1.2.6 2.4.6 3.6 0'),
  drawn('#E0A92B', 1.2, 'M8.3 6.2c3-1.7 7.4-1.7 10.4 0'),
  filled('#0F4C7A', polygon('16,16.2 21.5,18.8 22.8,24.8 19,29.5 13,29.5 9.2,24.8 10.5,18.8')),
  filled('#2F93D6', polygon('16,17.4 20.5,19.6 21.7,24.5 18.5,28.4 13.5,28.4 10.3,24.5 11.5,19.6')),
  filled(
    '#FFFFFF',
    'M13.3 22.9h5.4l-1 1.5h-.6l-.5 3.3h-1.2l-.5-3.3h-.6Z',
    'M16 18.3c1.5 1.3 1.9 2.1 1.9 2.9a1.9 1.2 0 0 1-3.8 0c0-.8.7-1.2 1.1-1.7.4.3.5.5.6.8.3-.6.3-1.3.2-2Z'
  ),
]);

/** Half a ring of the senate's seats, `outer` and `inner` its radii. */
const seats = (outer: number, inner: number): string =>
  `M${16 - outer} 22.5a${outer} ${outer} 0 0 1 ${2 * outer} 0h${inner - outer}a${inner} ${inner} 0 0 0 ${-2 * inner} 0Z`;

/** A senator sitting on (x, y), in a white and red toga. */
const senator = (x: number, y: number): PieceShape[] => [
  filled('#B5343A', `M${x - 1.7} ${y}a1.7 2.4 0 0 1 3.4 0Z`),
  filled('#8A5A3C', oval(x, y - 2.7, 1.15)),
];

/** The senate's seats, its senators and an influence cube. */
export const SENATE_BOARD: PieceArt = {
  ...tile('#274F3C', '#6BA384', [
    filled('#FFFFFF', seats(13, 10), seats(8.7, 5.7)),
    filled('#C3D6C8', seats(10, 8.7), seats(5.7, 4)),
    drawn('#3F7A5C', 1.2, 'M9.7 13l3.4 4.6M22.3 13l-3.4 4.6'),
    ...senator(5.2, 19.5),
    ...senator(8.3, 14.3),
    ...senator(16, 11.7),
    ...senator(23.7, 14.3),
    ...senator(26.8, 19.5),
    filled('#E3EBDD', box(3, 22.5, 26, 3.3, 0.8)),
    filled('#F2B06A', polygon('16,15.5 21,18 16,20.5 11,18')),
    filled('#C4702A', polygon('11,18 16,20.5 16,26 11,23.5')),
    filled('#8A450F', polygon('21,18 16,20.5 16,26 21,23.5')),
  ]),
  hue: '#79B094',
};

/** Duel's military track: its spaces at sunset, the points they bring and the red pawn. */
export const CONFLICT_TRACK: PieceArt = {
  ...tile('#33202E', '#E98B3E', [
    filled('#7A4157', 'M5.5 1.7h21a3.8 3.8 0 0 1 3.8 3.8v5c-9 3-19.6 3-28.6 0v-5a3.8 3.8 0 0 1 3.8-3.8Z'),
    filled('#FFD766', oval(16, 19, 5)),
    filled('#4A2A3E', 'M1.7 20.3h28.6v6.2a3.8 3.8 0 0 1-3.8 3.8h-21a3.8 3.8 0 0 1-3.8-3.8Z'),
    drawn('#FFE3B8', 1, ...[5, 9.7, 22.3, 27].map((x) => oval(x, 11.5, 1.7, 6))),
    ...laurel('#A8D08A', 9, 25.3, 3.5),
    ...laurel('#A8D08A', 23, 25.3, 3.5),
    drawn('#FFFFFF', 1.3, 'M7.9 24.1c.3-1.3 2.3-1.2 2.2.2-.1.9-1.4 1.7-2.2 2.6h2.4M24 23.5h-1.7l-.2 1.5c.7-.4 2-.3 2 .8 0 1.2-1.5 1.4-2.2.7'),
    filled('#7E1016', oval(16, 12, 4.8, 6.5), oval(16, 5, 2.2), oval(16, 19, 2.2), box(14.8, 4, 2.4, 16)),
    filled('#DB2F34', oval(16, 12, 3.7, 5.4), oval(16, 5, 1.2), oval(16, 19, 1.2)),
    filled('#F58A85', 'M13.1 12c0-2.4.8-4 2.1-4.5-.6 1.4-.9 2.9-.9 4.5s.3 3.1.9 4.5c-1.3-.5-2.1-2.1-2.1-4.5Z'),
  ]),
  hue: '#C94A45',
};
