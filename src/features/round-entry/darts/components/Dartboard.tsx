import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { BOARD_ORDER, BOARD_RINGS, SECTOR_DEG } from '@/domain/rulesets/darts/board';
import { segmentColor } from '@/features/round-entry/darts/utils/segmentColor';
import type { Band, Point } from '@/features/round-entry/darts/utils/boardPaths';
import { bandPath, centredTextY, polar } from '@/features/round-entry/darts/utils/boardPaths';
import type { Aim } from '@/features/round-entry/darts/utils/dartInput';
import { TOUCH_ONLY } from '@/features/round-entry/darts/utils/touchOnly';
import { useTheme } from '@/theme/ThemeProvider';

/** What a tap on the board aims at. */
export interface DartboardProps {
  readonly onAim: (aim: Aim) => void;
}

interface SectorProps extends DartboardProps {
  readonly sector: number;
  readonly atDeg: number;
}

// Drawn on a 200-unit square: the double ring's outer edge at 80 from the centre, the numbers round it up to 100.
const VIEW = 200;
const CENTRE: Point = { x: VIEW / 2, y: VIEW / 2 };
const DOUBLE_OUTER = 80;
const EDGE = 100;
const NUMBER_RADIUS = 90;
const NUMBER_SIZE = 11;
/** The surround's colour edges every band, about 1 pt wide on a 340 pt board: red and teal are of one lightness. */
const BAND_STROKE = 0.6;
/** Wide enough to leave the page's margins on a 390 pt screen. */
const BOARD_MAX_PT = 340;
/** The bull takes taps 13 units from the centre: 44 pt across on a 340 pt board, where it is drawn 25 pt wide. */
const BULL_REACH = 13;
/** Not drawn, only tapped: the bull's reach, and each sector's share of the number ring. */
const HIT_AREA = 'transparent';
/** The bands from the bull out, as fractions of the double ring's outer edge. */
const BANDS: readonly Band[] = [
  { inner: BOARD_RINGS.outerBull, outer: BOARD_RINGS.trebleInner, ring: 'single' },
  { inner: BOARD_RINGS.trebleInner, outer: BOARD_RINGS.trebleOuter, ring: 'triple' },
  { inner: BOARD_RINGS.trebleOuter, outer: BOARD_RINGS.doubleInner, ring: 'single' },
  { inner: BOARD_RINGS.doubleInner, outer: 1, ring: 'double' },
];

/** The whole board: a tap on a sector or its number aims at it, a tap near the centre aims at the bull. */
export function Dartboard({ onAim }: Readonly<DartboardProps>): React.JSX.Element {
  const th = useTheme();
  const board = th.colors.dartboard;
  // One press per shape: the shape drawn is the shape that takes the tap, with no angle to work out from where it fell.
  return (
    <View testID="dartboard" {...TOUCH_ONLY} style={{ width: '100%', maxWidth: BOARD_MAX_PT, aspectRatio: 1, alignSelf: 'center' }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW} ${VIEW}`}>
        <Circle cx={CENTRE.x} cy={CENTRE.y} r={EDGE} fill={board.surround} />
        {BOARD_ORDER.map((sector, i) => (
          <Sector key={sector} sector={sector} atDeg={i * SECTOR_DEG} onAim={onAim} />
        ))}
        <G testID="bull" onPress={() => onAim({ kind: 'bull' })}>
          <Circle cx={CENTRE.x} cy={CENTRE.y} r={BULL_REACH} fill={HIT_AREA} />
          <Circle
            cx={CENTRE.x}
            cy={CENTRE.y}
            r={BOARD_RINGS.outerBull * DOUBLE_OUTER}
            fill={board.green.bg}
            stroke={board.surround}
            strokeWidth={BAND_STROKE}
          />
          <Circle
            cx={CENTRE.x}
            cy={CENTRE.y}
            r={BOARD_RINGS.innerBull * DOUBLE_OUTER}
            fill={board.red.bg}
            stroke={board.surround}
            strokeWidth={BAND_STROKE}
          />
        </G>
      </Svg>
    </View>
  );
}

/** A sector's four bands from the bull out to the double, and its number round them. */
function Sector({ sector, atDeg, onAim }: Readonly<SectorProps>): React.JSX.Element {
  const th = useTheme();
  const board = th.colors.dartboard;
  const arc = { fromDeg: atDeg - SECTOR_DEG / 2, toDeg: atDeg + SECTOR_DEG / 2 };
  const label = polar(CENTRE, NUMBER_RADIUS, atDeg);
  return (
    <G testID={`sector-${sector}`} onPress={() => onAim({ kind: 'sector', sector })}>
      {BANDS.map((band) => (
        <Path
          key={band.inner}
          d={bandPath(CENTRE, { inner: band.inner * DOUBLE_OUTER, outer: band.outer * DOUBLE_OUTER }, arc)}
          fill={segmentColor(board, sector, band.ring).bg}
          stroke={board.surround}
          strokeWidth={BAND_STROKE}
        />
      ))}
      <Path d={bandPath(CENTRE, { inner: DOUBLE_OUTER, outer: EDGE }, arc)} fill={HIT_AREA} />
      <SvgText
        x={label.x}
        y={centredTextY(label.y, NUMBER_SIZE)}
        textAnchor="middle"
        fontSize={NUMBER_SIZE}
        fontFamily={th.fonts.mono}
        fill={board.dark.fg}
      >
        {String(sector)}
      </SvgText>
    </G>
  );
}
