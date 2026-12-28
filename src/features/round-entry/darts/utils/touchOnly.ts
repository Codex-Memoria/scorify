/**
 * The board, its zoom and its bull are touch only: screen readers and voice control enter darts on
 * the keypad, whose keys name the dart they enter, a switch away.
 */
export const TOUCH_ONLY = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
