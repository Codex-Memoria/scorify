import { useWindowDimensions } from 'react-native';

/**
 * The text size tier a layout is designed for (decision 0014): T0 as designed, T1 large enough to
 * rearrange a row of controls, T2 the largest, one column.
 */
export type TextScale = 'regular' | 'large' | 'largest';

/** Decision 0014: the usable width, in dp of text at ×1, under which a tier starts. */
const LARGE_UNDER_DP = 320;
const LARGEST_UNDER_DP = 240;
/** Decision 0014: a window narrower than this takes the large layout at least, which covers Android's display size setting. */
const NARROW_WINDOW_UNDER_DP = 360;

/**
 * The tier for a window `widthDp` wide at system text size `fontScale`, from its usable width
 * (width ÷ text size), and T1 at least under 360 dp: a 440 dp phone at ×1.3 keeps the reference layout, a 360 dp one at ×2 is T2.
 */
export function textScaleOf(widthDp: number, fontScale: number): TextScale {
  const usable = widthDp / fontScale;
  if (usable < LARGEST_UNDER_DP) return 'largest';
  return usable < LARGE_UNDER_DP || widthDp < NARROW_WINDOW_UNDER_DP ? 'large' : 'regular';
}

/** The window's text size tier (textScaleOf), which changes as the phone's text size or the window does. */
export function useTextScale(): TextScale {
  const { width, fontScale } = useWindowDimensions();
  return textScaleOf(width, fontScale);
}
