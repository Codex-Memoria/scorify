import React from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import type { SeatEntry } from '@/features/round-entry/lines/components/LineBox';
import { ZoneTitle } from '@/features/round-entry/lines/components/ZoneTitle';
import { useZoneMetrics } from '@/features/round-entry/lines/hooks/useZoneMetrics';
import type { SeatBox, SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { BESIDE_BOX_WIDTH_PT } from '@/features/round-entry/lines/utils/zoneBoxes';
import { zoneStyle } from '@/features/round-entry/lines/utils/zoneFill';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';

/** A seat's line worth `points` or nothing, and its only box. */
export interface TickZoneProps {
  readonly entry: SeatEntry;
  readonly line: SeatLine;
  readonly box: SeatBox;
  readonly points: number;
}

/** A line earned whole or not at all: touching its zone ticks it, which writes its points in its box, or empties it. */
export function TickZone({ entry, line, box, points }: Readonly<TickZoneProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { isStacked } = useZoneMetrics();
  const { seat, onType } = entry;
  const worth = tr.common.points(points);
  const isTicked = box.text === String(points);
  return (
    <Pressable
      onPress={() => onType(seat.participant.id, box.id, isTicked ? '' : String(points))}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isTicked }}
      accessibilityLabel={tr.common.labelled(tr.finalScore.boxA11y(box.name, seat.name), worth)}
      style={({ pressed }) => [zoneStyle(th, line.line.id, !isStacked), pressed && { opacity: th.opacity.pressed }]}
    >
      <ZoneTitle line={line} note={isStacked ? undefined : worth} isNarrow={false} isBeside={!isStacked} />
      <Row align="center" justify={isStacked ? 'flex-start' : 'center'} gap="sm" style={{ width: isStacked ? undefined : BESIDE_BOX_WIDTH_PT }}>
        <TickBox isTicked={isTicked} />
        {isStacked ? <Body size="body">{worth}</Body> : null}
      </Row>
    </Pressable>
  );
}

/** The square a tick goes in, outlined as the boxes one types in and as tall. */
function TickBox({ isTicked }: Readonly<{ isTicked: boolean }>): React.JSX.Element {
  const th = useTheme();
  const { boxHeightPt } = useZoneMetrics();
  return (
    <View
      style={{
        width: boxHeightPt,
        height: boxHeightPt,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: isTicked ? th.colors.primary : th.colors.inputBorder,
        borderRadius: th.radius.control,
        backgroundColor: isTicked ? th.colors.primary : th.colors.surface,
      }}
    >
      {isTicked ? <Check size={th.size.iconXl} color={th.colors.onPrimary} strokeWidth={th.stroke.bold} /> : null}
    </View>
  );
}
