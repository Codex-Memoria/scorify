import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import type { BubblePlacement } from '@/ui/layout/bubblePlacement';

/** Where the bubble is, and how to draw the arrow in its colours. */
export interface BubbleArrowProps {
  readonly placement: BubblePlacement;
  /** The side of the square, turned by 45 degrees, whose outer corner is the arrow. */
  readonly sizePt: number;
  readonly color: string;
  /** The bubble's own shadow, which is its outline on a theme that outlines its cards. */
  readonly shadow?: ViewStyle['boxShadow'];
}

/** Points at the target from the bubble's edge that faces it; decoration, which a touch and a screen reader skip. */
export function BubbleArrow({ placement, sizePt, color, shadow }: Readonly<BubbleArrowProps>): React.JSX.Element {
  const edge = placement.side === 'below' ? { top: -sizePt / 2 } : { bottom: -sizePt / 2 };
  return (
    <View
      testID="bubble-arrow"
      pointerEvents="none"
      aria-hidden
      style={{
        position: 'absolute',
        left: placement.arrowLeftPt - sizePt / 2,
        ...edge,
        width: sizePt,
        height: sizePt,
        backgroundColor: color,
        boxShadow: shadow,
        transform: [{ rotate: '45deg' }],
      }}
    />
  );
}
