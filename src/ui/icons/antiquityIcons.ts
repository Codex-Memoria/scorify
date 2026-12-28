import { createLucideIcon } from 'lucide-react-native';

/* The app's own drawings for the ancient world, on lucide's grid; none is traced from a publisher's artwork. */

/** A two-handled amphora, for trade. */
export const Amphora = createLucideIcon('amphora', [
  ['path', { d: 'M9 2h6', key: 'lip' }],
  ['path', { d: 'M10 2v6c-2.5 1-4 3-4 5.5 0 3 2.5 6.5 4 8.500h4c1.5-2 4-5.5 4-8.5 0-2.5-1.5-4.5-4-5.500V2', key: 'neck-and-body' }],
  ['path', { d: 'M10 4.500C6 4 4 7 6.5 10.5', key: 'left-handle' }],
  ['path', { d: 'M14 4.500c4-.5 6 2.5 3.5 6', key: 'right-handle' }],
]);

/** A guild's banner bearing a hammer. */
export const GuildBanner = createLucideIcon('guild-banner', [
  ['path', { d: 'M3 3h18', key: 'pole' }],
  ['path', { d: 'M5 3v18l7-3.5 7 3.500V3', key: 'cloth' }],
  ['path', { d: 'M9 7.500h6v2H9Z', key: 'head' }],
  ['path', { d: 'M12 9.500V14', key: 'handle' }],
]);

/** A senate's curved rows of seats around its rostrum. */
export const SenateSeats = createLucideIcon('senate-seats', [
  ['path', { d: 'M2 18a10 10 0 0 1 20 0', key: 'back-row' }],
  ['path', { d: 'M6.500 18a5.500 5.500 0 0 1 11 0', key: 'front-row' }],
  ['path', { d: 'M12 8v4.500', key: 'aisle' }],
  ['path', { d: 'M10.500 18h3v3h-3Z', key: 'rostrum' }],
]);

/** A stepped temple and its door. */
export const SteppedTemple = createLucideIcon('stepped-temple', [
  ['path', { d: 'M2 21h20v-5h-3v-5h-3V6h-3V3h-2v3H8v5H5v5H2Z', key: 'steps' }],
  ['path', { d: 'M10 21v-6h4v6', key: 'door' }],
]);
