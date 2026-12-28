import React from 'react';
import { Column } from './Column';
import type { RowProps } from './Row';
import { Row } from './Row';
import { useTextScale } from './useTextScale';

/** A row's spacing, kept when its children stack; they then take the whole width. */
export type StackingRowProps = Omit<RowProps, 'wrap' | 'align' | 'justify'>;

/** Children sharing a row, one under another at the largest text tier (decision 0014), where a share of the row breaks or cuts their words. */
export function StackingRow(props: Readonly<StackingRowProps>): React.JSX.Element {
  const isStacked = useTextScale() === 'largest';
  return isStacked ? <Column {...props} /> : <Row {...props} />;
}
