import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Keeps bottom actions off the edge of phones that report no home indicator. */
export const MIN_BOTTOM_INSET_PT = 16;

/** The height, in points, kept clear at the bottom of the screen for the home indicator. */
export function useBottomInset(): number {
  return Math.max(useSafeAreaInsets().bottom, MIN_BOTTOM_INSET_PT);
}
