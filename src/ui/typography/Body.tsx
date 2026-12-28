import React from 'react';
import type { TextProps } from 'react-native';
import { Text } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextSize } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';
import type { Tone } from '@/ui/layout/tone';
import { androidHyphenBreaks } from './hyphenBreaks';
import { lineHeightOf, pointsOf } from './textSize';

/** A running text's text props. */
export interface BodyProps extends TextProps {
  readonly size?: TextSize;
  readonly weight?: BodyWeight;
  readonly color?: string | undefined;
  readonly muted?: boolean;
  /** Text drawn straight on the page background, which is dark in some themes, or on a card (default). */
  readonly tone?: Extract<Tone, 'surface' | 'page'>;
  /** `relaxed` spaces lines at 1.5 times the size, for paragraphs of several lines. */
  readonly leading?: 'normal' | 'relaxed';
}

/** The cuts of the body face, from the theme's `fonts.body*`. */
export type BodyWeight = 'regular' | 'medium' | 'semi' | 'bold' | 'heavy';

/** Running text, in the colours of the background it sits on: the page is dark in some themes. */
export function Body({
  size = 'body',
  weight = 'regular',
  color,
  muted,
  tone = 'surface',
  leading = 'normal',
  style,
  ...rest
}: Readonly<BodyProps>): React.JSX.Element {
  const th = useTheme();
  const family = {
    regular: th.fonts.body,
    medium: th.fonts.bodyMedium,
    semi: th.fonts.bodySemi,
    bold: th.fonts.bodyBold,
    heavy: th.fonts.bodyHeavy,
  }[weight];
  const ink = textColor(th, tone, muted);
  const pt = pointsOf(th, size);
  const lineHeight = leading === 'relaxed' ? lineHeightOf(pt, 'relaxed') : undefined;
  return <Text {...rest} {...androidHyphenBreaks(rest)} style={[{ fontFamily: family, fontSize: pt, lineHeight, color: color ?? ink }, style]} />;
}

/** The text colour of the background the text sits on, faded when `muted`. */
function textColor(th: Theme, tone: NonNullable<BodyProps['tone']>, muted = false): string {
  if (tone === 'page') return muted ? th.colors.onBgMuted : th.colors.onBg;
  return muted ? th.colors.textMuted : th.colors.text;
}
