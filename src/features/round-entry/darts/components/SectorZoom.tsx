import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Dart } from '@/domain/game/types';
import { neighbours, SECTOR_DEG } from '@/domain/rulesets/darts/board';
import { segmentColor } from '@/features/round-entry/darts/utils/segmentColor';
import type { Band, Point } from '@/features/round-entry/darts/utils/boardPaths';
import { bandPath, centredTextY, polar } from '@/features/round-entry/darts/utils/boardPaths';
import { dartLabel } from '@/features/round-entry/darts/utils/dartLabels';
import { TOUCH_ONLY } from '@/features/round-entry/darts/utils/touchOnly';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

/** The sector tapped on the board, and what a tap on one of its rings enters. */
export interface SectorZoomProps {
  readonly sector: number;
  readonly onDart: (dart: Dart) => void;
}

interface SegmentProps {
  readonly dart: Dart;
  readonly band: Band;
  readonly atDeg: number;
  readonly onDart: (dart: Dart) => void;
}

// The board's centre is at the bottom middle of a 390 × 420 view, and the treble and double rings are
// widened from their true 8 mm so a finger hits them.
const WIDTH = 390;
const HEIGHT = 420;
const CENTRE: Point = { x: WIDTH / 2, y: HEIGHT };
/** The bands from the inner single out, in the view's units. */
const BANDS: readonly Band[] = [
  { inner: 70, outer: 170, ring: 'single' },
  { inner: 170, outer: 225, ring: 'triple' },
  { inner: 225, outer: 330, ring: 'single' },
  { inner: 330, outer: 385, ring: 'double' },
];
const NUMBER_RADIUS = 400;
/** The singles' numbers as round the board, the narrower rings' a little larger, bold on the coloured rings to read as large text. */
const FONT = { single: 18, ring: 20 } as const;
const SEGMENT_STROKE = 1.5;

/** The tapped sector between its neighbours, a tap on any of their rings entering that dart. */
export function SectorZoom({ sector, onDart }: Readonly<SectorZoomProps>): React.JSX.Element {
  const th = useTheme();
  const [left, middle, right] = neighbours(sector);
  const shown = [
    { sector: left, atDeg: -SECTOR_DEG },
    { sector: middle, atDeg: 0 },
    { sector: right, atDeg: SECTOR_DEG },
  ];
  return (
    <View {...TOUCH_ONLY}>
      <Svg width="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ aspectRatio: WIDTH / HEIGHT }}>
        <Rect width={WIDTH} height={HEIGHT} fill={th.colors.dartboard.surround} />
        {shown.map(({ sector: s, atDeg }) => {
          const label = polar(CENTRE, NUMBER_RADIUS, atDeg);
          return (
            <G key={s}>
              {BANDS.map((band) => (
                <Segment key={band.inner} dart={{ sector: s, ring: band.ring }} band={band} atDeg={atDeg} onDart={onDart} />
              ))}
              <SvgText
                x={label.x}
                y={centredTextY(label.y, FONT.single)}
                textAnchor="middle"
                fontSize={FONT.single}
                fontFamily={th.fonts.mono}
                fill={th.colors.dartboard.dark.fg}
              >
                {String(s)}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

/** One ring of one sector, a target for the finger. */
function Segment({ dart, band, atDeg, onDart }: Readonly<SegmentProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const board = th.colors.dartboard;
  const look = segmentColor(board, dart.sector, dart.ring);
  const mid = polar(CENTRE, (band.inner + band.outer) / 2, atDeg);
  const size = dart.ring === 'single' ? FONT.single : FONT.ring;
  return (
    <G testID={`segment-${dart.ring}-${dart.sector}`} onPress={() => onDart(dart)}>
      <Path
        d={bandPath(CENTRE, band, { fromDeg: atDeg - SECTOR_DEG / 2, toDeg: atDeg + SECTOR_DEG / 2 })}
        fill={look.bg}
        stroke={board.surround}
        strokeWidth={SEGMENT_STROKE}
      />
      <SvgText x={mid.x} y={centredTextY(mid.y, size)} textAnchor="middle" fontSize={size} fontFamily={th.fonts.monoBold} fill={look.fg}>
        {dartLabel(tr, dart)}
      </SvgText>
    </G>
  );
}
