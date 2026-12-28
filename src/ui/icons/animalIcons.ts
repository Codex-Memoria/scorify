import { createLucideIcon } from 'lucide-react-native';

/*
 * The app's own animals, drawn on lucide's 24-point grid so they take its size, colour and stroke.
 * Original drawings of the animals, never traced from a publisher's artwork (decision 0042).
 */

/** A bear's head from the front: round ears and a muzzle. */
export const BearHead = createLucideIcon('bear-head', [
  ['circle', { cx: '12', cy: '13.5', r: '7.5', key: 'head' }],
  ['path', { d: 'M5.5 9.75a2.8 2.8 0 1 1 3.33-3.05', key: 'left-ear' }],
  ['path', { d: 'M15.17 6.7a2.8 2.8 0 1 1 3.33 3.05', key: 'right-ear' }],
  ['ellipse', { cx: '12', cy: '16', rx: '3.2', ry: '2.6', key: 'muzzle' }],
  ['path', { d: 'M11.25 15h1.5', key: 'nose' }],
  ['path', { d: 'M9 11.5h.01', key: 'left-eye' }],
  ['path', { d: 'M15 11.5h.01', key: 'right-eye' }],
]);

/** An elk's head: branched antlers over a long face. */
export const ElkHead = createLucideIcon('elk-head', [
  ['path', { d: 'M8.5 11q3.5-1.5 7 0l-1 6.5q-.5 3-2.5 3t-2.5-3Z', key: 'head' }],
  ['path', { d: 'M8.7 12.3 5 14', key: 'left-ear' }],
  ['path', { d: 'm15.3 12.3 3.7 1.7', key: 'right-ear' }],
  ['path', { d: 'M10 10.3C7.5 9.3 6 7 6 2.5M6.3 5.8 3 4M7.2 8.2 3 8.5', key: 'left-antler' }],
  ['path', { d: 'M14 10.3c2.5-1 4-3.3 4-7.8M17.7 5.8 21 4M16.8 8.2l4.2.3', key: 'right-antler' }],
  ['path', { d: 'M11.25 17.5h1.5', key: 'nose' }],
]);

/** A fox's head: pointed ears, a narrow chin and its cheek markings. */
export const FoxHead = createLucideIcon('fox-head', [
  ['path', { d: 'M4 3.5 9 8q3-1.2 6 0l5-4.5 1 8.5q-4 7-9 9-5-2-9-9Z', key: 'head' }],
  ['path', { d: 'M3.2 12.5q4 .3 5.8 3.5', key: 'left-cheek' }],
  ['path', { d: 'M20.8 12.5q-4 .3-5.8 3.5', key: 'right-cheek' }],
  ['path', { d: 'M9 11.5h.01', key: 'left-eye' }],
  ['path', { d: 'M15 11.5h.01', key: 'right-eye' }],
  ['path', { d: 'M11.25 17.5h1.5', key: 'nose' }],
]);

/** A salmon leaping: a hooked jaw and a forked tail. */
export const SalmonLeap = createLucideIcon('salmon-leap', [
  ['path', { d: 'M6.5 16.5C6 9 12 3.5 21 4l-.5 3 1 1C20 13 14.5 16.5 7.5 17.5Z', key: 'body' }],
  ['path', { d: 'M7 17 2 15l3 3.5L6 22l2-4.5', key: 'tail' }],
  ['path', { d: 'M8 9.5 7 5q3-.8 6 .2', key: 'fin' }],
  ['path', { d: 'M16.5 8h.01', key: 'eye' }],
]);

/** A hawk soaring, seen from below: fingered wing tips and a fanned tail. */
export const SoaringHawk = createLucideIcon('soaring-hawk', [
  [
    'path',
    {
      d: 'M12 6c1 0 1.5 1 1.5 2.5C16 7 19 6.5 22 7l-2 2 2 1.5-2.5 1 1.5 2c-2.5.8-5 .8-7 0l2.5 5.5q-4.5-1.5-9 0l2.5-5.5c-2 .8-4.5.8-7 0l1.5-2-2.5-1 2-1.5-2-2c3-.5 6 0 8.5 1.5C10.5 7 11 6 12 6Z',
      key: 'silhouette',
    },
  ],
]);

/** A hare's head: two long ears. */
export const HareHead = createLucideIcon('hare-head', [
  ['circle', { cx: '12', cy: '15.5', r: '6.5', key: 'head' }],
  ['path', { d: 'M9 10C6.5 8 5.5 3.5 7.5 2.5S11 4.5 11 9', key: 'left-ear' }],
  ['path', { d: 'M15 10c2.5-2 3.5-6.5 1.5-7.5S13 4.5 13 9', key: 'right-ear' }],
  ['path', { d: 'M9.5 14.5h.01M14.5 14.5h.01', key: 'eyes' }],
  ['path', { d: 'M11.25 18h1.5', key: 'nose' }],
]);
