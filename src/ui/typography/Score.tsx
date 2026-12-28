import React from 'react';
import type { TextProps } from 'react-native';
import { Text } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextSize } from '@/theme/scale';
import type { Leading } from './textSize';
import { lineHeightOf, pointsOf } from './textSize';

/** A score's text props: `value` is formatted, or else the children are shown as they are. */
export interface ScoreProps extends TextProps {
  readonly value?: number;
  readonly size?: TextSize;
  readonly bold?: boolean;
  readonly color?: string | undefined;
  /** How far apart its lines are set, to line it up with a title beside it; the face's own by default. */
  readonly leading?: Leading;
}

/** Scores and numbers in the theme's mono face, with the language's thousands separator. */
export function Score({ value, size = 'body', bold, color, leading, style, children, ...rest }: Readonly<ScoreProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const pt = pointsOf(th, size);
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: bold ? th.fonts.monoBold : th.fonts.mono,
          fontSize: pt,
          lineHeight: leading === undefined ? undefined : lineHeightOf(pt, leading),
          color: color ?? th.colors.text,
        },
        style,
      ]}
    >
      {value !== undefined ? tr.format.score(value) : children}
    </Text>
  );
}
