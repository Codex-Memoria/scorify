import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Score } from '@/ui/typography/Score';

/** The points a seat scored in a round. */
export interface RoundScoreProps {
  readonly value: number;
}

/** A round's score, which grows with the text size; red when negative. */
export function RoundScore({ value }: Readonly<RoundScoreProps>): React.JSX.Element {
  const th = useTheme();
  return <Score value={value} size="body" color={scoreColor(th, value)} />;
}

function scoreColor(th: Theme, value: number): string {
  if (value < 0) return th.colors.danger;
  // A zero is a real score: muted, but as readable as other secondary text.
  if (value === 0) return th.colors.textMuted;
  return th.colors.text;
}
