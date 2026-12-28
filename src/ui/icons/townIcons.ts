import { createLucideIcon } from 'lucide-react-native';

/* The app's own drawings of a town and its works, on lucide's grid; none is traced from a publisher's artwork. */

/** A cottage beside its tree. */
export const Cottage = createLucideIcon('cottage', [
  ['path', { d: 'm2 12 7-7 7 7', key: 'roof' }],
  ['path', { d: 'M4 10v11h10V10', key: 'walls' }],
  ['path', { d: 'M9 21v-5', key: 'door' }],
  ['circle', { cx: '19.5', cy: '12', r: '3', key: 'crown' }],
  ['path', { d: 'M19.5 15v6', key: 'trunk' }],
]);

/** Two houses sharing a wall. */
export const TwinHouses = createLucideIcon('twin-houses', [
  ['path', { d: 'm2 11 5-6 5 6 5-6 5 6', key: 'roofs' }],
  ['path', { d: 'M3.5 10v10h17V10', key: 'walls' }],
  ['path', { d: 'M12 11v9', key: 'party-wall' }],
]);

/** Two towers under a dome. */
export const DomedCity = createLucideIcon('domed-city', [
  ['path', { d: 'M2 21a10 18 0 0 1 20 0', key: 'dome' }],
  ['path', { d: 'M2 21h20', key: 'ground' }],
  ['path', { d: 'M7 21v-7h4v7', key: 'low-tower' }],
  ['path', { d: 'M13 21V9h4v12', key: 'high-tower' }],
]);

/** A swimming pool's ladder over the water. */
export const PoolLadder = createLucideIcon('pool-ladder', [
  ['path', { d: 'M6 16V6a2.5 2.5 0 0 1 5 0', key: 'left-rail' }],
  ['path', { d: 'M15 16V6a2.5 2.5 0 0 1 5 0', key: 'right-rail' }],
  ['path', { d: 'M6 8h9M6 13h9', key: 'rungs' }],
  ['path', { d: 'M2 20q2.5-2 5 0t5 0 5 0 5 0', key: 'water' }],
]);

/** A worker in a hard hat. */
export const SiteWorker = createLucideIcon('site-worker', [
  ['path', { d: 'M5 9h14', key: 'brim' }],
  ['path', { d: 'M7 9a5 6 0 0 1 10 0', key: 'hat' }],
  ['path', { d: 'M8.5 9v1a3.5 3.5 0 0 0 7 0V9', key: 'face' }],
  ['path', { d: 'M4 22c0-4 3.5-5.5 8-5.500s8 1.5 8 5.5', key: 'shoulders' }],
]);

/** A permit struck with a cross. */
export const RefusedPermit = createLucideIcon('refused-permit', [
  ['path', { d: 'M5 2h9l5 5v15H5Z', key: 'sheet' }],
  ['path', { d: 'm9 11 6 6m0-6-6 6', key: 'cross' }],
]);
