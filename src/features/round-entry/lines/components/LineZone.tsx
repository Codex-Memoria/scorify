import React from 'react';
import { View } from 'react-native';
import type { SeatEntry } from '@/features/round-entry/lines/components/LineBox';
import { LineBox } from '@/features/round-entry/lines/components/LineBox';
import { ZoneTitle } from '@/features/round-entry/lines/components/ZoneTitle';
import { useZoneMetrics } from '@/features/round-entry/lines/hooks/useZoneMetrics';
import type { SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { boxRows, isBesideName } from '@/features/round-entry/lines/utils/zoneBoxes';
import { zoneStyle } from '@/features/round-entry/lines/utils/zoneFill';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';

/** A seat's line on the sheet. */
export interface LineZoneProps {
  readonly entry: SeatEntry;
  readonly line: SeatLine;
  /** Takes half the sheet, beside another block, and its share of the block's height. */
  readonly isNarrow: boolean;
}

/** A line on its colour, the same on every sheet: its pictogram and name, then its boxes beside them or in rows below. */
export function LineZone({ entry, line, isNarrow }: Readonly<LineZoneProps>): React.JSX.Element {
  const th = useTheme();
  const { isStacked } = useZoneMetrics();
  const room = { isNarrow, isStacked };
  const isBeside = isBesideName(line.boxes.length, room);
  const rows = isBeside ? [line.boxes] : boxRows(line.boxes, room);
  return (
    <View style={[zoneStyle(th, line.line.id, isBeside), isNarrow && { flexGrow: 1 }]}>
      <ZoneTitle line={line} note={line.note} isNarrow={isNarrow} isBeside={isBeside} />
      {rows.map((boxes) => (
        <Row key={boxes[0]?.id} gap="sm">
          {boxes.map((box) => (
            <LineBox key={box.id} entry={entry} line={line} box={box} isWide={!isBeside} />
          ))}
        </Row>
      ))}
    </View>
  );
}
