import { useWindowDimensions } from 'react-native';
import { LEADING } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';

/** The height every box of a sheet shares, and whether a zone sets its boxes under its name rather than beside it. */
export interface ZoneMetrics {
  readonly boxHeightPt: number;
  readonly isStacked: boolean;
}

/**
 * The usable width (width ÷ text size) under which a zone stacks: from there, the longest names of the 8 languages
 * would break inside a word beside a box. A 360 dp phone at ×1.3 has 277.
 */
const STACKED_UNDER_DP = 270;

/** The measures of a sheet's zones at the phone's text size: a box holds a line of digits, one touch target at least. */
export function useZoneMetrics(): ZoneMetrics {
  const th = useTheme();
  const { width, fontScale } = useWindowDimensions();

  return {
    boxHeightPt: Math.max(th.size.touch, Math.ceil(th.type.headline * LEADING.open * fontScale)),
    isStacked: width / fontScale < STACKED_UNDER_DP,
  };
}
