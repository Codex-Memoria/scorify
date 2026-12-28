import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { HeaderFit, HeaderWidths } from '@/features/home/utils/homeHeaderFit';
import { homeHeaderFit } from '@/features/home/utils/homeHeaderFit';

/** What the home header reads off its parts: what it draws, and how a part reports its width. */
export interface HomeHeaderFit {
  readonly fit: HeaderFit;
  readonly measure: (part: keyof HeaderWidths) => (event: LayoutChangeEvent) => void;
}

/** A width that moved by less than this is the same layout: it does not render again. */
const SAME_WIDTH_PT = 0.5;

const UNMEASURED: HeaderWidths = { rowPt: undefined, logoPt: undefined, wordedSettingsPt: undefined };

/**
 * What the home header draws. The button's full width is read off a copy that is always laid out, so no width
 * depends on the answer and a change gives one new answer, with no flicker.
 */
export function useHomeHeaderFit(): HomeHeaderFit {
  const th = useTheme();
  const [widths, setWidths] = useState<HeaderWidths>(UNMEASURED);
  const measure = (part: keyof HeaderWidths) => (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setWidths((now) => {
      const before = now[part];
      return before !== undefined && Math.abs(before - width) < SAME_WIDTH_PT ? now : { ...now, [part]: width };
    });
  };
  return { fit: homeHeaderFit(widths, th.space.sm), measure };
}
