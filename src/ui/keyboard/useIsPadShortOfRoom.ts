import { useWindowDimensions } from 'react-native';
import { useTextScale } from '@/ui/layout/useTextScale';
import { useNumberEntry } from './NumberEntryProvider';
import { isLowWindow } from './numberPadLayout';

/**
 * Whether the app's pad is up with no room left for the page's footer between it and the score: in a low window, or at the largest text,
 * which doubles the footer. The footer is back once the pad closes.
 */
export function useIsPadShortOfRoom(): boolean {
  const isLow = isLowWindow(useWindowDimensions());
  const isTextLargest = useTextScale() === 'largest';

  return useNumberEntry()?.isOnPad === true && (isLow || isTextLargest);
}
