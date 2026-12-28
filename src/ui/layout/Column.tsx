import React from 'react';
import type { FlexBoxProps } from './FlexBox';
import { FlexBox } from './FlexBox';

/** A column's alignment and spacing, in steps of the theme's scale. */
export type ColumnProps = Omit<FlexBoxProps, 'direction' | 'wrap'>;

/** Children stacked top to bottom, spaced by the theme's scale (decision 0007). */
export function Column(props: Readonly<ColumnProps>): React.JSX.Element {
  return <FlexBox {...props} direction="column" />;
}
