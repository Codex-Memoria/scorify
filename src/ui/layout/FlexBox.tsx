import React from 'react';
import type { HostInstance, ViewProps, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { MarginProps, SpacingProps } from './spacingStyle';
import { spacingStyle } from './spacingStyle';

/** How a box lines up its children, spaced by the theme's scale; `style` carries computed values only. */
export interface FlexBoxProps extends ViewProps, SpacingProps, MarginProps {
  readonly direction: 'row' | 'column';
  /** Across the direction (`alignItems`). */
  readonly align?: ViewStyle['alignItems'];
  /** Along the direction (`justifyContent`). */
  readonly justify?: ViewStyle['justifyContent'];
  /** Share of the free space the box takes in its parent. */
  readonly flex?: number;
  /** Lets the children flow onto further lines, as chips do. */
  readonly wrap?: boolean;
  /** The view's handle, for a screen that measures it. */
  readonly ref?: React.Ref<HostInstance>;
}

/** The view under Row and Column, which screens use instead of it. */
export function FlexBox({
  direction,
  align,
  justify,
  flex,
  wrap = false,
  gap,
  rowGap,
  columnGap,
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  marginTop,
  marginBottom,
  style,
  ...rest
}: Readonly<FlexBoxProps>): React.JSX.Element {
  const th = useTheme();
  const layout: ViewStyle = { flexDirection: direction, alignItems: align, justifyContent: justify, flex, flexWrap: wrap ? 'wrap' : undefined };
  const spacing = spacingStyle(th.space, {
    gap,
    rowGap,
    columnGap,
    padding,
    paddingX,
    paddingY,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    marginTop,
    marginBottom,
  });
  return <View {...rest} style={[layout, spacing, style]} />;
}
