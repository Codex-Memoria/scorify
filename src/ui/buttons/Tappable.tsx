import React from 'react';
import type { AccessibilityRole, HostInstance, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from './Pressable';

/** A pressable area: what screen readers call it, and its own style, which the press dims. */
export interface TappableProps extends Omit<PressableProps, 'style' | 'accessibilityRole'> {
  readonly accessibilityRole: AccessibilityRole;
  readonly style?: StyleProp<ViewStyle>;
  /** The area's handle, for a caller that measures it. */
  readonly ref?: React.Ref<HostInstance>;
}

/** A row, card or choice that dims while pressed, or faded while disabled: the app's answer to a tap on anything but a button. */
export function Tappable({ style, ...props }: Readonly<TappableProps>): React.JSX.Element {
  const th = useTheme();
  const opacityOf = (pressed: boolean): number => {
    if (props.disabled) return th.opacity.disabled;
    return pressed ? th.opacity.pressed : 1;
  };
  return <Pressable {...props} style={({ pressed }) => [style, { opacity: opacityOf(pressed) }]} />;
}
