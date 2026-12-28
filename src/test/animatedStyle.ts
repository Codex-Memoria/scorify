import { getAnimatedStyle } from 'react-native-reanimated';
import type { HostElement } from './hostElements';

/** The style Reanimated animates on a view: its opacity, and its transform steps while it has any. */
export interface AnimatedStyle {
  readonly opacity: number;
  readonly transform?: readonly Readonly<Record<string, number | string>>[];
}

/** Reanimated types getAnimatedStyle as a function of no argument and no result; it takes the animated view and gives its style. */
export const animatedStyleOf = getAnimatedStyle as unknown as (view: HostElement) => AnimatedStyle;
