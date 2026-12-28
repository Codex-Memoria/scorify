import React from 'react';
import type { ScoreProps } from '@/ui/typography/Score';
import { Score } from '@/ui/typography/Score';

/** The number between a stepper's buttons and the room it keeps at the regular text size. */
export interface StepValueProps extends Omit<ScoreProps, 'numberOfLines'> {
  readonly minWidthPt: number;
}

/**
 * The number between the − and + of a stepper: one line that grows past `minWidthPt` with the text size,
 * where a fixed width would break « 1 000 » in two.
 */
export function StepValue({ minWidthPt, style, ...rest }: Readonly<StepValueProps>): React.JSX.Element {
  return <Score {...rest} numberOfLines={1} style={[{ minWidth: minWidthPt, textAlign: 'center' }, style]} />;
}
