import React from 'react';
import { View } from 'react-native';
import type { SegmentState } from '@/features/round-entry/utils/segmentState';
import { segmentStateOf } from '@/features/round-entry/utils/segmentState';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Row } from '@/ui/layout/Row';

/** A side's goals as a row of segments, and what a goal is for. */
export interface GoalSegmentsProps {
  /** How many goals win the match: one segment each. */
  readonly count: number;
  /** The goals scored, which fill the segments from the left; past `count`, they start over from the left. */
  readonly filled: number;
  /** How many of them, the last ones, are not saved yet: outlined but hollow. */
  readonly waiting?: number;
  /** The side's colour, which fills the scored segments. */
  readonly color: number;
}

interface SegmentProps {
  readonly state: SegmentState | 'waiting';
  readonly color: number;
}

interface SegmentLook {
  readonly fill: string;
  readonly outline: string;
  /** The dot on the segment, none when it is plain. */
  readonly dot?: string;
}

const SEGMENT_HEIGHT_PT = 16;
const OUTLINE_PT = 2;
/** The mark of a segment passed more than once, which a colour alone would not tell from the first lap. */
const DOT_PT = 6;

/**
 * The goals of a side as segments sharing the card's width, filled from the left as they are scored.
 * A demi's points can carry a side past the target: the segments are then passed again, each lap taking another look.
 * Drawing only: the score is said by the score beside it.
 */
export function GoalSegments({ count, filled, waiting = 0, color }: Readonly<GoalSegmentsProps>): React.JSX.Element {
  return (
    <Row gap="xs" accessible={false} importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => (
        <Segment key={i} state={i < filled && i >= filled - waiting ? 'waiting' : segmentStateOf(i, filled, count)} color={color} />
      ))}
    </Row>
  );
}

/** One segment: the side's colour and its ink swap at every other lap, a dot of the other one marking the change. */
function Segment({ state, color }: Readonly<SegmentProps>): React.JSX.Element {
  const th = useTheme();
  const band = playerColor(th, color);
  const looks: Record<SegmentProps['state'], SegmentLook> = {
    empty: { fill: th.colors.track, outline: th.colors.border },
    waiting: { fill: th.colors.surface, outline: th.colors.text },
    filled: { fill: band.bg, outline: band.fg },
    filledDot: { fill: band.bg, outline: band.fg, dot: band.fg },
    inverse: { fill: band.fg, outline: band.bg },
    inverseDot: { fill: band.fg, outline: band.bg, dot: band.bg },
  };
  const { fill, outline, dot } = looks[state];
  return (
    <View
      testID="goal-segment"
      style={{
        flex: 1,
        height: SEGMENT_HEIGHT_PT,
        borderRadius: th.radius.controlSmall,
        borderWidth: OUTLINE_PT,
        borderColor: outline,
        backgroundColor: fill,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {dot === undefined ? null : (
        <View testID="goal-segment-dot" style={{ width: DOT_PT, height: DOT_PT, borderRadius: th.radius.pill, backgroundColor: dot }} />
      )}
    </View>
  );
}
