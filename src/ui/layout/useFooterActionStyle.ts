import type { ViewStyle } from 'react-native';
import { useWindowDimensions } from 'react-native';
import { SPACE } from '@/theme/scale';
import { FOOTER_PADDING_X } from './Footer';
import { useFooterStacked } from './useFooterStacked';

/**
 * The share of a footer's width one of its actions takes: all the room left by default, or at least `share`
 * of the footer's inner width, widened to its label when larger text needs it, so a word never breaks. None
 * when the footer is stacked: a main-axis size would then become a height that squeezes the label.
 */
export function useFooterActionStyle(share?: number): ViewStyle | undefined {
  const { width } = useWindowDimensions();
  const isStacked = useFooterStacked();
  if (isStacked) return undefined;
  if (share === undefined) return { flex: 1 };
  // In points: Yoga takes a percentage `minWidth` of the footer's full width, its side padding included.
  return { minWidth: (width - 2 * SPACE[FOOTER_PADDING_X]) * share, flexShrink: 0 };
}
