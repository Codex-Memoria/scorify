import { createLucideIcon } from 'lucide-react-native';

/* The app's own drawings from nature, on lucide's grid; none is traced from a publisher's artwork. */

/** An acorn in its cup, for stored food. */
export const Acorn = createLucideIcon('acorn', [
  ['path', { d: 'M4.5 10c0-3.5 3.5-5 7.5-5s7.5 1.5 7.5 5Z', key: 'cup' }],
  ['path', { d: 'M6 10c0 6 3.5 9.5 6 11.5 2.5-2 6-5.5 6-11.5', key: 'nut' }],
  ['path', { d: 'M12 5c0-1.5 1-2.5 2.5-3', key: 'stem' }],
]);

/** A full sack, tied at the neck. */
export const FullSack = createLucideIcon('full-sack', [
  ['path', { d: 'M9.5 7 7.5 2.500h9L14.5 7', key: 'neck' }],
  ['path', { d: 'M9.5 7h5c3.5 2.5 5.5 6 5.5 9.500S16.5 22 12 22s-8-2-8-5.500S6 9.5 9.5 7Z', key: 'belly' }],
]);

/** A seedling on the curve of a planet. */
export const SproutingPlanet = createLucideIcon('sprouting-planet', [
  ['path', { d: 'M2 21a10 7.5 0 0 1 20 0', key: 'ground' }],
  ['path', { d: 'M12 13.500V8', key: 'stem' }],
  ['path', { d: 'M12 9C11.5 5 8.5 3.5 5 4c0 4 3 5.5 7 5', key: 'left-leaf' }],
  ['path', { d: 'M12 8c.5-4 3.5-5.5 7-5 0 4-3 5.5-7 5', key: 'right-leaf' }],
  ['path', { d: 'M8 18.500h.01M15.5 17.500h.01', key: 'craters' }],
]);

/** A six-sided board tile bearing a tree. */
export const GreeneryTile = createLucideIcon('greenery-tile', [
  ['path', { d: 'M12 2 21 7v10l-9 5-9-5V7Z', key: 'tile' }],
  ['path', { d: 'm12 7 3.5 7h-7Z', key: 'foliage' }],
  ['path', { d: 'M12 14v3', key: 'trunk' }],
]);
