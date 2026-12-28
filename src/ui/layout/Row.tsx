import React from 'react';
import type { FlexBoxProps } from './FlexBox';
import { FlexBox } from './FlexBox';

/** A row's alignment and spacing, in steps of the theme's scale. */
export type RowProps = Omit<FlexBoxProps, 'direction'>;

/** Children side by side, spaced by the theme's scale (decision 0007). */
export function Row(props: Readonly<RowProps>): React.JSX.Element {
  return <FlexBox {...props} direction="row" />;
}
