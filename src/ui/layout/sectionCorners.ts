import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/**
 * Rounds the top corners of a list section's first row and the bottom corners of its last, so rows
 * drawn one by one in a virtualised list read as one card.
 */
export function sectionCorners(th: Theme, first: boolean, last: boolean): ViewStyle {
  const top = first ? th.radius.card : 0;
  const bottom = last ? th.radius.card : 0;
  return {
    borderRadius: 0,
    borderTopLeftRadius: top,
    borderTopRightRadius: top,
    borderBottomLeftRadius: bottom,
    borderBottomRightRadius: bottom,
    overflow: 'hidden',
  };
}
