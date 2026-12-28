import React from 'react';
import { View } from 'react-native';
import type { SpaceToken } from '@/theme/scale';
import { Row } from './Row';

/** The items to lay out, how many go to a row, the space between them, and the button drawn for each. */
export interface GridRowsProps<T> {
  readonly items: readonly T[];
  readonly perRow: number;
  readonly gap: SpaceToken;
  readonly children: (item: T) => React.ReactNode;
}

/** Buttons laid out `perRow` to a row, the last row padded so its buttons keep the others' width. */
export function GridRows<T>({ items, perRow, gap, children }: Readonly<GridRowsProps<T>>): React.JSX.Element {
  const rows = Array.from({ length: Math.ceil(items.length / perRow) }, (_, r) => items.slice(r * perRow, (r + 1) * perRow));
  return (
    <>
      {rows.map((row, r) => (
        <Row key={r} gap={gap}>
          {row.map((item) => children(item))}
          {Array.from({ length: perRow - row.length }, (_, k) => (
            <View key={`gap-${k}`} style={{ flex: 1 }} />
          ))}
        </Row>
      ))}
    </>
  );
}
