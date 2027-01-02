import { createLucideIcon } from 'lucide-react-native';

/* The app's own drawings of board game pieces, on lucide's grid; none is traced from a publisher's artwork. */

/** Three dice side by side, for three of a kind. */
export const TripleDice = createLucideIcon('triple-dice', [
  ['rect', { width: '8', height: '8', x: '8', y: '3', rx: '1', key: 'top' }],
  ['rect', { width: '8', height: '8', x: '3', y: '13', rx: '1', key: 'left' }],
  ['rect', { width: '8', height: '8', x: '13', y: '13', rx: '1', key: 'right' }],
]);
