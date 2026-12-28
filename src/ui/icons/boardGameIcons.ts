import { createLucideIcon } from 'lucide-react-native';

/* The app's own drawings of board game pieces, on lucide's grid; none is traced from a publisher's artwork. */

/** Two playing cards, one fanned behind the other. */
export const CardFan = createLucideIcon('card-fan', [
  ['path', { d: 'M10 6h10v15H10Z', key: 'front' }],
  ['path', { d: 'M10 18.5 4 17 7 3l9 2v1', key: 'back' }],
  ['path', { d: 'm15 11 2 2.5-2 2.5-2-2.500Z', key: 'pip' }],
]);

/** A six-sided token bearing a star. */
export const PointToken = createLucideIcon('point-token', [
  ['path', { d: 'M12 2 21 7v10l-9 5-9-5V7Z', key: 'token' }],
  ['path', { d: 'm12 8 1.2 2.6 2.8.4-2 2 .5 2.9-2.5-1.4-2.5 1.4.5-2.9-2-2 2.8-.4Z', key: 'star' }],
]);

/** A round token with two chevrons going up. */
export const ProgressToken = createLucideIcon('progress-token', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'token' }],
  ['path', { d: 'm8 11.5 4-4 4 4M8 17l4-4 4 4', key: 'chevrons' }],
]);

/** A card bearing a star. */
export const StarCard = createLucideIcon('star-card', [
  ['path', { d: 'M4 2h16v20H4Z', key: 'card' }],
  ['path', { d: 'm12 7 1.5 3.2 3.5.5-2.5 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.500L7 10.700l3.5-.5Z', key: 'star' }],
]);

/** A card sticking out from under another. */
export const TuckedCard = createLucideIcon('tucked-card', [
  ['path', { d: 'M4 3h13v13H4Z', key: 'over' }],
  ['path', { d: 'M17 7l4 1.5-5 13-9-3.5 1-2', key: 'under' }],
]);

/** Three dice side by side, for three of a kind. */
export const TripleDice = createLucideIcon('triple-dice', [
  ['rect', { width: '8', height: '8', x: '8', y: '3', rx: '1', key: 'top' }],
  ['rect', { width: '8', height: '8', x: '3', y: '13', rx: '1', key: 'left' }],
  ['rect', { width: '8', height: '8', x: '13', y: '13', rx: '1', key: 'right' }],
]);

/** Two tokens stacked on a hexagon of the board. */
export const TokenStack = createLucideIcon('token-stack', [
  ['path', { d: 'M7 14 2 17.5 7 21.5h10l5-4L17 14', key: 'hexagon' }],
  ['ellipse', { cx: '12', cy: '5', rx: '5', ry: '2.5', key: 'top' }],
  ['path', { d: 'M7 5v5.5C7 11.9 9.2 13 12 13s5-1.1 5-2.5V5', key: 'upper-token' }],
  ['path', { d: 'M7 10.5V16c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-5.5', key: 'lower-token' }],
]);

/** A cube of crystal, catching the light. */
export const CrystalCube = createLucideIcon('crystal-cube', [
  ['path', { d: 'm10 6.5 7.5 4v8L10 22.5l-7.5-4v-8Z', key: 'cube' }],
  ['path', { d: 'm2.5 10.5 7.5 4 7.5-4M10 14.5v8', key: 'edges' }],
  ['path', { d: 'M19 1.5v5M16.5 4h5', key: 'glint' }],
]);
