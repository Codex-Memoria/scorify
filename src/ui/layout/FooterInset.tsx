import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useFooterPaddingBottom } from './useFooterPaddingBottom';

/** The box under a footer's actions: its own look, and the steps it asks for under the button. */
export interface FooterInsetProps {
  /** The space the bar asks for under its button. */
  readonly ownPt: number;
  /** The space above the buttons, which the space under them matches on the tab bar. */
  readonly topPt: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly children: React.ReactNode;
}

/**
 * The frame of a footer or button bar: its bottom padding follows the keyboard and the home indicator over the keyboard's own time, as an
 * ease-out (the system's `keyboard` curve is private); with reduced motion it jumps (decision 0012).
 */
export function FooterInset({ ownPt, topPt, style, children }: Readonly<FooterInsetProps>): React.JSX.Element {
  const { paddingBottomPt, transitionMs } = useFooterPaddingBottom(ownPt, topPt);
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View
      style={[
        style,
        {
          paddingBottom: paddingBottomPt,
          transitionProperty: 'paddingBottom',
          transitionDuration: reduceMotion ? 0 : transitionMs,
          transitionTimingFunction: 'ease-out',
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
