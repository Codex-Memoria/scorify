import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from './Pressable';

/** An icon button's icon and action; `label` is what a screen reader says. */
export interface IconButtonProps {
  readonly onPress: () => void;
  readonly label: string;
  readonly children: React.ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly disabled?: boolean;
}

/** An icon-only button on the theme's touch target. */
export function IconButton({ onPress, label, children, style, disabled = false }: Readonly<IconButtonProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={th.space.xs}
      style={({ pressed }) => [
        { width: th.size.touch, height: th.size.touch, borderRadius: th.radius.control, alignItems: 'center', justifyContent: 'center' },
        (pressed || disabled) && { opacity: disabled ? th.opacity.disabled : th.opacity.pressed },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}
