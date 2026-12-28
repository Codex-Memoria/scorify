import React from 'react';
import type { HostInstance, TextProps } from 'react-native';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextSize } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';
import { glyphRoomPt, withGlyphRoom } from './glyphRoom';
import { androidHyphenBreaks } from './hyphenBreaks';
import { longestWordScale } from './longestWordScale';
import type { Leading } from './textSize';
import { lineHeightOf, pointsOf, trackingOf } from './textSize';

/** A title's text props. */
export interface TitleProps extends TextProps {
  readonly size?: TextSize;
  readonly color?: string | undefined;
  /** Sets it in the display face's heavier cut, as the names on game cards. */
  readonly bold?: boolean;
  /** Another theme's faces, for a theme's name drawn in its own face. */
  readonly fonts?: Theme['fonts'];
  /** How far apart its lines are set, the same in every theme. */
  readonly leading?: Leading;
  /** The text's handle, for a caller that moves the screen reader's focus to it. */
  readonly ref?: React.Ref<HostInstance>;
}

/** Large titles are tracked tighter, as display faces need. */
const TIGHT_TRACKING_FROM_PT = 30;

/** A title, in the theme's display face; it stops growing with the phone's text once a word would break in two on the screen. */
export function Title({
  size = 'largeTitle',
  color,
  bold,
  fonts: ownFonts,
  leading,
  style,
  maxFontSizeMultiplier,
  ...rest
}: Readonly<TitleProps>): React.JSX.Element {
  const th = useTheme();
  const pt = pointsOf(th, size);
  const fonts = ownFonts ?? th.fonts;
  const lineLeading = leading ?? 'normal';
  const { width, fontScale } = useWindowDimensions();
  const wordScale = typeof rest.children === 'string' ? longestWordScale(rest.children, pt, width - 2 * th.space.xl) : fontScale;
  return (
    <Text
      {...rest}
      {...androidHyphenBreaks(rest)}
      maxFontSizeMultiplier={wordScale < fontScale ? Math.min(wordScale, maxFontSizeMultiplier ?? wordScale) : maxFontSizeMultiplier}
      style={[
        {
          fontFamily: bold ? fonts.displayBold : fonts.display,
          fontSize: pt,
          color: color ?? th.colors.text,
          letterSpacing: pt >= TIGHT_TRACKING_FROM_PT ? trackingOf(pt, 'tight') : 0,
          lineHeight: lineHeightOf(pt, lineLeading),
        },
        withGlyphRoom(StyleSheet.flatten(style) ?? {}, glyphRoomPt(pt, lineLeading)),
      ]}
    />
  );
}
