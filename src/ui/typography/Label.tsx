import React from 'react';
import type { TextProps } from 'react-native';
import { Text } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { trackingOf } from './textSize';

/** A section label's text props. */
export interface LabelProps extends TextProps {
  readonly color?: string;
  /** Titles a section: screen readers list it among the headings they jump between. */
  readonly heading?: boolean;
}

/** Small uppercase section label. */
export function Label({ color, heading = false, style, ...rest }: Readonly<LabelProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Text
      {...rest}
      {...(heading ? { accessibilityRole: 'header' } : {})}
      style={[
        {
          fontFamily: th.fonts.bodyBold,
          fontSize: th.type.caption,
          letterSpacing: trackingOf(th.type.caption, 'caps'),
          textTransform: 'uppercase',
          color: color ?? th.colors.onBgMuted,
        },
        style,
      ]}
    />
  );
}
