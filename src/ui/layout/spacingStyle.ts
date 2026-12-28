import type { ViewStyle } from 'react-native';
import type { SpaceToken } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';

/** Padding and gap as steps of the theme's spacing scale, never as points (decision 0007). */
export interface SpacingProps {
  /** Between the children. */
  readonly gap?: SpaceToken | undefined;
  /** Between the lines of wrapped children, over `gap`. */
  readonly rowGap?: SpaceToken | undefined;
  /** Between the children of a line, over `gap`. */
  readonly columnGap?: SpaceToken | undefined;
  readonly padding?: SpaceToken | undefined;
  /** Left and right, over `padding`. */
  readonly paddingX?: SpaceToken | undefined;
  /** Top and bottom, over `padding`. */
  readonly paddingY?: SpaceToken | undefined;
  /** Over `paddingY` and `padding`. */
  readonly paddingTop?: SpaceToken | undefined;
  /** Over `paddingY` and `padding`. */
  readonly paddingBottom?: SpaceToken | undefined;
  /** Over `paddingX` and `padding`. */
  readonly paddingLeft?: SpaceToken | undefined;
  /** Over `paddingX` and `padding`. */
  readonly paddingRight?: SpaceToken | undefined;
}

/** The space a box keeps from its neighbours above and below, in steps of the spacing scale. */
export interface MarginProps {
  readonly marginTop?: SpaceToken | undefined;
  readonly marginBottom?: SpaceToken | undefined;
}

/**
 * The padding, gaps and margins of `spacing` in points of `space`. React Native resolves the
 * overlaps: a side beats an axis, which beats `padding`, and a row or column gap beats `gap`.
 */
export function spacingStyle(space: Readonly<Theme['space']>, spacing: Readonly<SpacingProps & MarginProps>): ViewStyle {
  const points = (token: SpaceToken | undefined): number | undefined => (token === undefined ? undefined : space[token]);
  return {
    gap: points(spacing.gap),
    rowGap: points(spacing.rowGap),
    columnGap: points(spacing.columnGap),
    padding: points(spacing.padding),
    paddingHorizontal: points(spacing.paddingX),
    paddingVertical: points(spacing.paddingY),
    paddingTop: points(spacing.paddingTop),
    paddingBottom: points(spacing.paddingBottom),
    paddingLeft: points(spacing.paddingLeft),
    paddingRight: points(spacing.paddingRight),
    marginTop: points(spacing.marginTop),
    marginBottom: points(spacing.marginBottom),
  };
}
