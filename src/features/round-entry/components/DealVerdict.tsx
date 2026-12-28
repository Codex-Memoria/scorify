import React from 'react';
import { Verdict } from '@/components/Verdict';
import { useTheme } from '@/theme/ThemeProvider';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';

/** A deal sheet's verdict card, coloured by its tone in the current theme. */
export function DealVerdict({ text, tone }: Readonly<DealVerdictView>): React.JSX.Element {
  const th = useTheme();
  const color = { plain: th.colors.text, muted: th.colors.textMuted, success: th.colors.successText, danger: th.colors.danger }[tone];
  return <Verdict text={text} color={color} />;
}
