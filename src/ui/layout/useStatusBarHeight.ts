import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The classic 20 pt status bar, kept where the phone reports no top inset. */
const MIN_STATUS_BAR_PT = 20;

/** The height, in points, that the status bar covers at the top of the screen. */
export function useStatusBarHeight(): number {
  return Math.max(useSafeAreaInsets().top, MIN_STATUS_BAR_PT);
}
