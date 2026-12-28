import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { TOTAL_POINTS } from '@/domain/rulesets/tarot/tarot';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The attack's points, the points its contract needs, and whether it made them. */
export interface PointsGaugeProps {
  readonly points: number;
  readonly needed: number;
  readonly made: boolean;
}

/** The gauge's drawing: the bar, the mark standing out of it, and the label centred under the mark. */
const GAUGE = { height: 40, barHeight: 14, markWidth: 2, markHeight: 20, markTop: -3, labelTop: 20, labelWidth: 80 } as const;

/** The attack's points on a bar out of 91, with a mark at the points the contract needs. */
export function PointsGauge({ points, needed, made }: Readonly<PointsGaugeProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { fontScale } = useWindowDimensions();
  // As wide as its text grows, or « 56 needed » wraps onto the result under the gauge.
  const labelWidth = GAUGE.labelWidth * Math.min(fontScale, BOXED_TEXT_SCALE);
  const mark: `${number}%` = `${(needed / TOTAL_POINTS) * 100}%`;
  return (
    <View aria-hidden style={{ height: GAUGE.height }}>
      <View style={{ height: GAUGE.barHeight, borderRadius: th.radius.pill, overflow: 'hidden', backgroundColor: th.colors.track }}>
        <View style={{ width: `${(points / TOTAL_POINTS) * 100}%`, height: '100%', backgroundColor: made ? th.colors.success : th.colors.danger }} />
      </View>
      <View
        style={{
          position: 'absolute',
          top: GAUGE.markTop,
          left: mark,
          marginLeft: -GAUGE.markWidth / 2,
          width: GAUGE.markWidth,
          height: GAUGE.markHeight,
          backgroundColor: th.colors.text,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: GAUGE.labelTop,
          left: mark,
          marginLeft: -labelWidth / 2,
          width: labelWidth,
          alignItems: 'center',
        }}
      >
        <Body size="footnote" weight="bold" maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {tr.tarot.neededMark(needed)}
        </Body>
      </View>
    </View>
  );
}
