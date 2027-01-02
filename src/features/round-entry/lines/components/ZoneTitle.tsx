import React from 'react';
import { View } from 'react-native';
import { LineIcon } from '@/features/round-entry/lines/components/LineIcon';
import type { SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The line a zone is for, and whether it leaves room beside it for the boxes. */
export interface ZoneTitleProps {
  readonly line: SeatLine;
  /** What the points do: come off the total, or are fixed. */
  readonly note?: string | undefined;
  readonly isNarrow: boolean;
  readonly isBeside: boolean;
}

/** A zone's pictogram, name and note. */
export function ZoneTitle({ line, note, isNarrow, isBeside }: Readonly<ZoneTitleProps>): React.JSX.Element {
  // The longest names only fit whole in the smaller size, in half a sheet or under the largest text.
  const isSmall = useTextScale() === 'largest' || isNarrow;
  return (
    <Row align="center" gap="sm" style={{ flex: isBeside ? 1 : undefined }}>
      <LineIcon piece={line.piece} />
      <View style={{ flex: 1 }}>
        <Body size={isSmall ? 'small' : 'body'}>{line.name}</Body>
        {note === undefined ? null : <Body size="small">{note}</Body>}
      </View>
    </Row>
  );
}
