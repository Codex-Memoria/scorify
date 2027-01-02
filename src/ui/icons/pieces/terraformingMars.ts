import type { PieceArt } from '@/ui/icons/pieces/piece';
import { laurel } from '@/ui/icons/pieces/laurel';
import { box, card, drawn, filled, hexTile, oval, polygon, tile } from '@/ui/icons/pieces/piece';

/* Terraforming Mars's tiles, project cards and the plaques of its board. */

const SPACE = '#1B1A24';
const METAL = '#C9CED3';
const METAL_EDGE = '#5D666E';
const MARS_ORANGE = '#E0702E';

/** The terraform rating: a planet and its rising arrow in the committee's laurels, on orange. */
export const TERRAFORM_RATING = tile('#7E2A0B', MARS_ORANGE, [
  filled('#F29355', 'M5.5 1.7h12L1.7 17.5v-12a3.8 3.8 0 0 1 3.8-3.8Z'),
  ...laurel('#8A300D', 15.5, 17, 10),
  filled('#3B1206', oval(15.5, 17, 7.6)),
  filled('#FFC487', oval(15.5, 17, 6.3)),
  drawn('#3B1206', 1.1, oval(15.5, 17, 2.9, 6.3), 'M15.5 10.7v12.6M9.2 17h12.6M10.4 13.4h10.2M10.4 20.6h10.2'),
  drawn(MARS_ORANGE, 2.4, 'M28.3 3.7L19.5 5.4L22.4 7.7L19.6 11.4L21.1 12.7L24.4 9.6L26.7 12.5Z'),
  drawn(MARS_ORANGE, 3.6, 'M19.8 5L22.2 7.7'),
  filled('#3B1206', 'M28.3 3.7L19.5 5.4L22.4 7.7L19.6 11.4L21.1 12.7L24.4 9.6L26.7 12.5Z'),
]);

/** A milestone: its emblem over its plate, claimed by a player's cube. */
export const MILESTONE = tile(METAL_EDGE, METAL, [
  filled('#F4F6F7', 'M5.5 1.7h12L1.7 17.5v-12a3.8 3.8 0 0 1 3.8-3.8Z'),
  filled('#1F5A1A', box(3, 18.5, 26, 9, 1.4)),
  filled('#6CC24A', box(4.2, 19.7, 23.6, 6.6, 0.7)),
  drawn('#1F5A1A', 1.5, 'M7 23h7.5'),
  filled('#7A4E0A', box(4.5, 4, 11, 11.5, 1.4)),
  filled('#F7CF57', box(5.6, 5.1, 8.8, 9.3, 0.6)),
  filled('#5A3A22', box(9.4, 10.5, 1.2, 3)),
  filled('#1E7A34', oval(10, 8.8, 3)),
  filled('#8FC4F5', polygon('22,10.5 28,13.5 22,16.5 16,13.5')),
  filled('#3F86D6', polygon('16,13.5 22,16.5 22,23.5 16,20.5')),
  filled('#1F559B', polygon('28,13.5 22,16.5 22,23.5 28,20.5')),
]);

/** An award: a winged medal. */
export const AWARD = tile(METAL_EDGE, METAL, [
  filled('#F4F6F7', 'M5.5 1.7h12L1.7 17.5v-12a3.8 3.8 0 0 1 3.8-3.8Z'),
  filled('#8A5C08', 'M16 21C10 21 5 17.5 3.3 10.5c3 1.5 5.5 2 8.7 2h8c3.2 0 5.7-.5 8.7-2C27 17.5 22 21 16 21Z'),
  filled('#F0B92F', 'M16 19.5c-5 0-9-2.5-11-7 2.5 1 4.5 1.3 7 1.3h8c2.5 0 4.5-.3 7-1.3-2 4.5-6 7-11 7Z'),
  drawn('#8A5C08', 0.9, 'M7.5 16c2.5.7 4 .7 6 .3M24.5 16c-2.5.7-4 .7-6 .3'),
  filled('#8A5C08', oval(16, 16.5, 6.6)),
  filled('#FFE08A', oval(16, 16.3, 5.4)),
  filled('#C98D12', polygon('16,12.3 17.2,15 20.1,15.2 17.9,17.1 18.6,20 16,18.4 13.4,20 14.1,17.1 11.9,15.2 14.8,15')),
  filled('#8A5C08', box(4.5, 23.7, 23, 5, 2.5)),
  filled('#F7C95A', box(5.5, 24.5, 21, 3.4, 1.7)),
  drawn('#8A5C08', 1.1, 'M10 26.2h12'),
]);

/** A greenery tile. */
export const GREENERY_TILE = hexTile('#1D5A22', '#57B045', [
  filled('#8AD36F', polygon('16,1.9 28.3,9 16,16 3.7,9')),
  filled('#3C8F33', polygon('3.7,16 16,23 28.3,16 28.3,23 16,30.1 3.7,23')),
  drawn('#5A3A22', 2, 'M16 25v-7M10 21.5v-4M22 21.5v-4'),
  filled('#1E6B2B', oval(10, 15, 3.7), oval(22, 15, 3.7), oval(16, 13, 5.5)),
  filled('#3FA548', oval(9.4, 14.2, 2.3), oval(21.4, 14.2, 2.3), oval(15.2, 11.8, 3.7)),
]);

/** A city tile, edged in grey: towers under their dome on the red ground. */
export const CITY_TILE: PieceArt = {
  ...hexTile('#6F777D', '#D08A52', [
    filled('#C6A99A', polygon('3.6,14 3.6,8.9 16,1.8 28.4,8.9 28.4,14')),
    filled('#8E4A28', polygon('3.6,14.5 9,11 14,14 21,10.5 28.4,14.5 28.4,19 3.6,19')),
    filled('#B5672F', polygon('3.6,21 16,26 28.4,20 28.4,23.1 16,30.2 3.6,23.1')),
    filled('#E8F4F9', 'M5.5 22.5a10.5 12 0 0 1 21 0Z'),
    filled('#A9D3E4', 'M6.7 22.5a9.3 10.8 0 0 1 18.6 0Z'),
    filled('#4A555E', box(9.5, 16, 3.5, 6.5), box(13.7, 13, 4.4, 9.5), box(18.8, 15.2, 3.5, 7.3)),
    filled(
      '#FFE08A',
      box(10.5, 17.5, 1.3, 1.3),
      box(14.7, 14.7, 1, 1.3),
      box(16.2, 14.7, 1, 1.3),
      box(14.7, 17.3, 1, 1.3),
      box(16.2, 17.3, 1, 1.3),
      box(19.9, 17, 1.3, 1.3)
    ),
    drawn('#FFFFFF', 1, 'M8.5 18.5c.9-2.8 2.4-4.6 4.3-5.6'),
    filled('#6F777D', box(5, 22.2, 22, 1.8, 0.6)),
  ]),
  hue: '#B87048',
};

/** A project card: a probe's view of an asteroid, and its points. */
export const PROJECT_CARD: PieceArt = {
  ...card('#E6E2DA', [
    filled('#2F8F3E', box(3.8, 5.8, 24.4, 3)),
    filled('#F0B92F', box(6, 2.6, 4, 4, 0.6)),
    filled(SPACE, box(6.3, 10, 19.4, 12)),
    filled('#FFFFFF', oval(8.5, 12.5, 0.5), oval(23.5, 19.5, 0.5), oval(21, 12, 0.5), oval(9, 20, 0.5)),
    filled('#6E5647', 'M11.5 16.5c0-3 2-3.8 4.7-3.8 2.5 0 3.8 1.5 4.5 4.3-.3 3-2 4.5-4.7 4.5-2.7.2-4.5-1.5-4.5-4Z'),
    filled('#A98A73', 'M12.5 16c0-2.3 1.5-3.5 3.5-3.5 1.3 0 2.3.5 2.7 1.3-1 2.7-3.2 4.2-5.7 4.5-.3-.6-.5-1.4-.5-2.3Z'),
    filled('#4B382C', oval(17.8, 17.3, 1.1), oval(15, 14.8, 0.8)),
    drawn('#9A958B', 0.9, 'M7 25h9M7 27.5h7'),
    filled('#5A2410', oval(22.3, 25.3, 4)),
    filled('#C77B4C', oval(22.3, 25.1, 3.2)),
    drawn('#FFFFFF', 1.4, 'M21.7 24.1l1-.8v3.6'),
  ]),
  hue: '#4C8F57',
};
