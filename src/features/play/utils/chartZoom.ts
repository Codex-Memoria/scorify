import type { Matrix4 } from '@shopify/react-native-skia';
import type { RoundsAxis } from '@/domain/stats/chart';
import { shortStep } from '@/lib/format';
import type { PlotEdges } from '@/features/play/utils/chartGeometry';

/** The plot's four edges on the canvas: the rounds run from left to right, the values from bottom to top. */
export interface PlotBox extends PlotEdges {
  readonly top: number;
  readonly bottom: number;
}

/** How far each axis may zoom in; 1 keeps it at the whole game. */
export interface ZoomLimits {
  readonly rounds: number;
  readonly values: number;
}

/** A pinch stops once three rounds fill the plot. */
const MIN_VISIBLE_ROUNDS = 3;
/** A double tap zooms this much around the finger, on each axis within its limit. */
const DOUBLE_TAP_ZOOM = 2.5;
/** Above this scale an axis counts as zoomed in. */
const ZOOMED_FROM = 1.01;

/** Victory's row-major 4×4 matrix of a zoom on both axes: x' = zx × x + sx, y' = zy × y + sy. */
export function zoomMatrix(zx: number, sx: number, zy: number, sy: number): Matrix4 {
  'worklet';
  return [zx, 0, 0, sx, 0, zy, 0, sy, 0, 0, 1, 0, 0, 0, 0, 1];
}

/**
 * How far the chart zooms: the rounds until three fill the plot, the values until the plot shows `labels`
 * steps of what the axis can still write apart (formatShort), so its labels stay whole and distinct.
 */
export function zoomLimits(axis: RoundsAxis, minV: number, maxV: number, labels: number): ZoomLimits {
  const [from, to] = axis.domain;
  const step = shortStep(Math.max(Math.abs(minV), Math.abs(maxV)));
  return {
    rounds: Math.max(1, (to - from) / (MIN_VISIBLE_ROUNDS - 1)),
    values: Math.max(1, (maxV - minV) / (labels * step)),
  };
}

// keptAxis comes first: a worklet captures what it calls when it is defined.

/** One axis' zoom brought between 1 and `max`, its shift keeping the plot covered from `low` to `high`. */
function keptAxis(zoom: number, shift: number, low: number, high: number, max: number): readonly [zoom: number, shift: number] {
  'worklet';
  const z = Math.min(Math.max(zoom, 1), max);
  return [z, Math.min(Math.max(shift, high - z * high), low - z * low)];
}

/**
 * The zoom brought back within its limits on each axis, the plot still covering its edges: Victory's pinch
 * and pan go unbounded. Undefined when it already is.
 */
export function keptInPlot(m: Matrix4, plot: PlotBox, limits: ZoomLimits): Matrix4 | undefined {
  'worklet';
  const [zx, sx, zy, sy] = [m[0], m[3], m[5], m[7]];
  const [x, xShift] = keptAxis(zx, sx, plot.left, plot.right, limits.rounds);
  const [y, yShift] = keptAxis(zy, sy, plot.top, plot.bottom, limits.values);
  return x === zx && xShift === sx && y === zy && yShift === sy ? undefined : zoomMatrix(x, xShift, y, yShift);
}

/** Whether either axis is zoomed in. */
function isZoomed(m: Matrix4): boolean {
  'worklet';
  return m[0] > ZOOMED_FROM || m[5] > ZOOMED_FROM;
}

/**
 * A double tap's zoom: in around the finger on both axes, each within its limit, or back to the whole
 * game once either is zoomed (WCAG 2.5.1: the one-finger way to the pinch).
 */
export function doubleTapZoom(m: Matrix4, x: number, y: number, plot: PlotBox, limits: ZoomLimits): Matrix4 {
  'worklet';
  if (isZoomed(m)) return zoomMatrix(1, 0, 1, 0);
  const zx = Math.min(DOUBLE_TAP_ZOOM, limits.rounds);
  const zy = Math.min(DOUBLE_TAP_ZOOM, limits.values);
  const wanted = zoomMatrix(zx, x * (1 - zx), zy, y * (1 - zy));
  return keptInPlot(wanted, plot, limits) ?? wanted;
}

/** The zoom with the values back at the whole game, the rounds left as they are. */
export function withWholeValues(m: Matrix4): Matrix4 {
  'worklet';
  return zoomMatrix(m[0], m[3], 1, 0);
}
