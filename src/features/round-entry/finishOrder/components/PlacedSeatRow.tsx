import React from 'react';
import { useWindowDimensions } from 'react-native';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { PlacedSeat } from '@/features/round-entry/finishOrder/hooks/useFinishOrderSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { Chip } from '@/ui/display/Chip';
import { Column } from '@/ui/layout/Column';
import { FlexBox } from '@/ui/layout/FlexBox';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The seat placed, drawn as a row. */
export interface PlacedSeatRowProps {
  readonly placed: PlacedSeat;
}

/** Room for « 1er » and « 10e » in the chip at the regular text size; the phone's text size scales it, as it does the chip's text. */
const PLACE_COLUMN_MIN_WIDTH_PT = 52;

/** A seat placed: its place, who it is and the way to take it back; at the largest text size the way back goes under. */
export function PlacedSeatRow({ placed }: Readonly<PlacedSeatRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { fontScale } = useWindowDimensions();
  const isStacked = useTextScale() === 'largest';
  return (
    <FlexBox direction={isStacked ? 'column' : 'row'} align={isStacked ? 'flex-start' : 'center'} justify="space-between" gap="sm">
      {/* Beside the way back the name takes the room left and wraps; stacked, it has the whole line. */}
      <Row flex={isStacked ? 0 : 1} align="center" gap="md" accessible accessibilityLabel={placed.a11yLabel}>
        {/* « 1er » is wider than « 2e »: the column keeps the avatars and names of every row in line. */}
        <Column align="flex-start" style={{ minWidth: PLACE_COLUMN_MIN_WIDTH_PT * fontScale }}>
          <Chip label={placed.ordinal} strong />
        </Column>
        <SeatAvatars seat={placed.seat} size={th.size.avatarMd} />
        <Body size="lead" weight="bold" style={{ flexShrink: 1 }}>
          {placed.name}
        </Body>
      </Row>
      <TextLink label={tr.finishOrder.remove} accessibilityLabel={placed.removeLabel} onPress={placed.remove} />
    </FlexBox>
  );
}
