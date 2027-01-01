import React from 'react';
import type { ViewStyle } from 'react-native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useIsOnTabBar } from './TabBarProvider';
import { useKeyboardCover } from './useKeyboardCovering';

/** The page's own style, and the page. */
export interface KeyboardPaddingProps {
  readonly style: ViewStyle;
  readonly children: React.ReactNode;
}

/**
 * A page that pads its bottom by the part the phone's keyboard lies over. React Native's view works that part out from where the page
 * sits in its parent, which an iOS sheet puts lower in the window than it says: such a page ends where the window does, so it pads by
 * the keyboard's whole height.
 */
export function KeyboardPadding({ style, children }: Readonly<KeyboardPaddingProps>): React.JSX.Element {
  const isOnTabBar = useIsOnTabBar();
  if (Platform.OS === 'ios' && !isOnTabBar) return <FullHeightPadding style={style}>{children}</FullHeightPadding>;

  // Android pads too: its root view reports the keyboard through the window insets, and the window is not resized.
  return (
    <KeyboardAvoidingView behavior="padding" style={style} collapsable={false}>
      {children}
    </KeyboardAvoidingView>
  );
}

/** Pads by the keyboard's height over its own time, as an ease-out (the system's `keyboard` curve is private); with reduced motion it jumps. */
function FullHeightPadding({ style, children }: Readonly<KeyboardPaddingProps>): React.JSX.Element {
  const { heightPt, durationMs } = useKeyboardCover();
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View
      collapsable={false}
      style={[
        style,
        {
          paddingBottom: heightPt,
          transitionProperty: 'paddingBottom',
          transitionDuration: reduceMotion ? 0 : durationMs,
          transitionTimingFunction: 'ease-out',
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
