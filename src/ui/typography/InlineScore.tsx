import React from 'react';
import { Text } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

/** The number of an inline score, and its colour when it differs from the surrounding text. */
export interface InlineScoreProps {
  readonly value: number;
  readonly color?: string;
}

/** Inline bold mono number inside running text. */
export function InlineScore({ value, color }: Readonly<InlineScoreProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return <Text style={{ fontFamily: th.fonts.monoBold, color }}>{tr.format.score(value)}</Text>;
}
