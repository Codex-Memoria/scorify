import React, { useEffect } from 'react';
import type { Gesture } from 'react-native-gesture-handler';
import { type SharedValue, useSharedValue } from 'react-native-reanimated';
import type { Matrix4 } from '@shopify/react-native-skia';
import { firstOf } from './required';
import { IDENTITY } from './skia.mock';

/** Stand-in for victory-native, drawn on Skia (skia.mock.ts): it lays the plot out at a fixed size and draws what `renderOutside` gives. */

/** A gesture's axes, as Victory's transformConfig names them. */
type Dimensions = 'x' | 'y' | readonly ('x' | 'y')[];

/** The plot's four edges on the canvas. */
interface Bounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** A value's place on the canvas along one axis. */
type Scale = (value: number) => number;

/** What `renderOutside` is given: each seat's points on the canvas, the plot's edges and the scales. */
interface OutsideArg {
  readonly points: Readonly<Record<string, readonly { readonly x: number; readonly y: number }[]>>;
  readonly chartBounds: Bounds;
  readonly xScale: Scale;
  readonly yScale: Scale;
}

/** The props of CartesianChart that tests read: what it is given to plot, how it labels both axes, and which axes its gestures move. */
export interface PlottedChart {
  readonly data: readonly Readonly<Record<string, number>>[];
  readonly domain: { readonly x: readonly number[]; readonly y: readonly number[] };
  readonly xAxis: { readonly tickValues: readonly number[]; readonly tickCount: number; readonly formatXLabel: (value: number) => string };
  readonly yAxis: readonly {
    readonly tickCount: number;
    readonly enableRescaling?: boolean;
    readonly formatYLabel: (value: number) => string;
  }[];
  readonly transformConfig: { readonly pinch: { readonly dimensions: Dimensions }; readonly pan: { readonly dimensions: Dimensions } };
}

/** What the chart is given besides what tests read: the keys of its lines, how it reports its plot, what it draws over it, and its gestures. */
interface ChartProps extends PlottedChart {
  readonly yKeys: readonly string[];
  readonly onChartBoundsChange?: (bounds: Bounds) => void;
  readonly renderOutside?: (arg: OutsideArg) => React.ReactNode;
  readonly customGestures?: ReturnType<typeof Gesture.Exclusive>;
}

/** Victory's transform state as the chart reads it: its matrix, and the matrix a gesture starts from. */
interface TransformState {
  readonly matrix: SharedValue<Matrix4>;
  readonly offset: SharedValue<Matrix4>;
}

/** A finger's place on the canvas, as the event of a tap gives it. */
interface Finger {
  readonly x: number;
  readonly y: number;
}

/** The plot's size in tests: rounds across 300 points from 10, values up 240 points from 260. */
const BOUNDS: Bounds = { left: 10, right: 310, top: 20, bottom: 260 };

/** What the chart was last given, and the last transform state it was handed. */
let plotted: ChartProps | undefined;
let transform: TransformState | undefined;

/** The chart records what it is given, reports its plot and draws what `renderOutside` gives, in place of the axes and the lines. */
export const CartesianChart = (props: ChartProps): React.ReactNode => {
  useEffect(() => {
    plotted = props;
    props.onChartBoundsChange?.(BOUNDS);
  });
  const [x0 = 0, x1 = 1] = props.domain.x;
  const [y0 = 0, y1 = 1] = props.domain.y;
  const xScale: Scale = (value) => BOUNDS.left + ((value - x0) / (x1 - x0)) * (BOUNDS.right - BOUNDS.left);
  const yScale: Scale = (value) => BOUNDS.bottom - ((value - y0) / (y1 - y0)) * (BOUNDS.bottom - BOUNDS.top);
  const points = Object.fromEntries(
    props.yKeys.map((key) => [key, props.data.map((row) => ({ x: xScale(row['round'] ?? 0), y: yScale(row[key] ?? 0) }))])
  );

  return props.renderOutside?.({ points, chartBounds: BOUNDS, xScale, yScale }) ?? null;
};

/** What the chart was last given to plot, kept from one test to the next of a file; throws only before the file's first render. */
export function plottedChart(): ChartProps {
  if (!plotted) throw new Error('No CartesianChart has rendered');
  return plotted;
}

/**
 * The transform state the chart last asked for, which tests zoom by setting its matrix; kept across
 * tests like plottedChart, it throws only before the first one.
 */
export function chartTransform(): TransformState {
  if (!transform) throw new Error('No chart transform state was asked for');
  return transform;
}

/** The chart's taps, which tests give a finger's place: the double tap, and the tap that waits for it to fail. */
interface ChartGestures {
  readonly doubleTap: (finger: Finger) => void;
  readonly tap: (finger: Finger) => void;
}

/** A gesture's end handler, called at a finger's place as the recognizer calls it once the gesture succeeded. */
function endedAt(gesture: ReturnType<ReturnType<typeof Gesture.Exclusive>['toGestureArray']>[number]): (finger: Finger) => void {
  const onEnd = gesture.handlers.onEnd;
  if (!onEnd) throw new Error('A chart gesture has no end handler');

  // The handlers read the finger's x and y only: the rest of a tap's event is left out.
  return (finger) => (onEnd as (event: Finger, success: boolean) => void)(finger, true);
}

/** The gestures the chart gave Victory: `Gesture.Exclusive(doubleTap, tap)`. */
export function chartGestures(): ChartGestures {
  const { customGestures } = plottedChart();
  if (!customGestures) throw new Error('The chart gave no gestures');
  const [doubleTap, tap] = firstOf(customGestures.toGestureArray(), 2, 'the chart gestures');

  return { doubleTap: endedAt(doubleTap), tap: endedAt(tap) };
}

/**
 * The zoom, at the whole game until a test moves it, in shared values like Victory's: the chart's reactions
 * call their get() and set(). As Victory does, the state object is new at each render, its values the same.
 */
export const useChartTransformState = (): { state: TransformState } => {
  const state: TransformState = { matrix: useSharedValue(IDENTITY), offset: useSharedValue(IDENTITY) };
  useEffect(() => {
    transform = state;
  });
  return { state };
};
