import React from 'react';
import type { AccessibilityRole, PressableProps, StyleProp, ViewProps, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';

/** What every card takes: its content and the computed style laid over the theme's panel. */
interface CardFrame {
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: React.ReactNode;
}

/** A pressable card takes every Pressable prop and names its role; one without `onPress` is a View and takes every View prop. */
export type CardProps =
  | (CardFrame &
      Omit<PressableProps, 'style' | 'children' | 'onPress' | 'accessibilityRole'> & {
        readonly onPress: NonNullable<PressableProps['onPress']>;
        readonly accessibilityRole: AccessibilityRole;
      })
  | (CardFrame & Omit<ViewProps, 'style' | 'children'> & { readonly onPress?: undefined });

/** A panel on the theme's surface colour, radius and shadow; pressable when it has `onPress`. */
export function Card({ style, children, ...rest }: Readonly<CardProps>): React.JSX.Element {
  const th = useTheme();
  const base: ViewStyle = {
    backgroundColor: th.colors.surface,
    borderRadius: th.radius.card,
    boxShadow: th.shadow.card,
    borderWidth: th.colors.cardBorder ? th.border.regular : 0,
    borderColor: th.colors.cardBorder ?? undefined,
  };
  if (rest.onPress === undefined) {
    return (
      <View {...rest} style={[base, style]}>
        {children}
      </View>
    );
  }
  return (
    <Pressable {...rest} style={({ pressed }) => [base, pressed && { opacity: th.opacity.pressedSurface }, style]}>
      {children}
    </Pressable>
  );
}
