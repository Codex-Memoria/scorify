/**
 * How a segment of a goal row looks: empty, then the side's colour, then a dot of the ink on it, then the ink,
 * then a dot of the colour on it, then the colour again, and so on at each lap.
 */
export type SegmentState = 'empty' | 'filled' | 'filledDot' | 'inverse' | 'inverseDot';

/**
 * The state of the segment at `index` once `goals` are in a row of `count` segments, the goals filling it from the left
 * and starting over from the left each time they pass the last segment.
 */
export function segmentStateOf(index: number, goals: number, count: number): SegmentState {
  if (goals <= index) return 'empty';

  switch (Math.floor((goals - index - 1) / count) % 4) {
    case 0:
      return 'filled';
    case 1:
      return 'filledDot';
    case 2:
      return 'inverse';
    default:
      return 'inverseDot';
  }
}
