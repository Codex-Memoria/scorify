import React from 'react';
import { View } from 'react-native';
import { LineIcon } from '@/features/round-entry/lines/components/LineIcon';
import type { SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { useTheme } from '@/theme/ThemeProvider';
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

/** A zone's pictogram beside its name, and its note under both. */
export function ZoneTitle({ line, note, isNarrow, isBeside }: Readonly<ZoneTitleProps>): React.JSX.Element {
  const th = useTheme();
  // The longest names only fit whole in the smaller size, in half a sheet or under the largest text.
  const isSmall = useTextScale() === 'largest' || isNarrow;
  return (
    <View style={{ flex: isBeside ? 1 : undefined, gap: th.space.xs }}>
      <Row align="center" gap="sm">
        <LineIcon piece={line.piece} />
        <Body size={isSmall ? 'small' : 'body'} style={{ flex: 1 }}>
          {line.name}
        </Body>
      </Row>
      {note === undefined ? null : <Body size="caption">{note}</Body>}
    </View>
  );
}
