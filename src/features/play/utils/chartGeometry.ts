import type { Matrix4 } from '@shopify/react-native-skia';
import type { ParticipantId } from '@/domain/game/ids';
import type { Scored } from '@/domain/game/scoring';
import type { Participant, Rules } from '@/domain/game/types';
import type { ChartMode, RoundsAxis } from '@/domain/stats/chart';
import { chartSeries, niceMax, roundsAxis } from '@/domain/stats/chart';

/** The lines to draw in seat order, the rounds' axis they stand on, the target line of a running total, and the value axis' ends. */
export interface PlotSeries {
  readonly series: readonly (readonly number[])[];
  readonly axis: RoundsAxis;
  readonly target: number | undefined;
  readonly minV: number;
  readonly maxV: number;
}

/** A seat and its line on the plot. */
export interface SeatPoints {
  readonly seat: Participant;
  readonly points: readonly number[];
}

/** The plot's left and right edges on the canvas. */
export interface PlotEdges {
  readonly left: number;
  readonly right: number;
}

/** A point of a line on the plot, in canvas points. */
export interface PlotPoint {
  readonly x: number;
  readonly y: number;
}

/** The whole rounds in view, and the gap between two labelled ones. */
export interface RoundsInView {
  readonly first: number;
  readonly last: number;
  readonly step: number;
}

/** The most rounds labelled on the axis at once, to keep room between labels (viewOf keeps the window within it). */
export const MAX_ROUND_LABELS = 7;

/** Whole steps of a label, times a power of ten. */
const LABEL_STEPS = [1, 2, 5, 10];
/** Absorbs the rounding of the zoom's maths, so a round on the very edge of the plot counts as in view. */
const EDGE_TOLERANCE = 1e-6;

/**
 * Each seat's line in `mode`, and a value axis from below zero when a line dips there, up to a round value
 * that reaches the target and every value.
 */
export function plotSeries(game: Scored & { readonly rulesSnapshot: Pick<Rules, 'targetScore'> }, mode: ChartMode): PlotSeries {
  const series = chartSeries(game, mode);
  const values = series.flat();
  const target = mode === 'cumul' ? game.rulesSnapshot.targetScore : undefined;
  const axis = roundsAxis(mode, game.rounds.length);
  return { series, axis, target, maxV: niceMax(Math.max(target ?? 0, ...values, 0)), minV: Math.min(0, ...values) };
}

/**
 * A plot x moved by the zoom, read from Victory's row-major 4×4 matrix (x' = zoom × x + shift). Lines are
 * placed with it and zoomedY rather than drawn under the matrix, which would widen their strokes as it zooms.
 */
export function zoomedX(x: number, matrix: Matrix4): number {
  'worklet';
  return matrix[0] * x + matrix[3];
}

/** A plot y moved by the zoom on the values' axis: y' = zoom × y + shift. */
export function zoomedY(y: number, matrix: Matrix4): number {
  'worklet';
  return matrix[5] * y + matrix[7];
}

/** The plot x a zoomed x stands for: the inverse of zoomedX. */
export function unzoomedX(x: number, matrix: Matrix4): number {
  'worklet';
  return (x - matrix[3]) / matrix[0];
}

/**
 * The height of a line, drawn through `points` in x order, at `x`: between two points on the segment that
 * joins them, beyond the ends at the end; none for a line without points.
 */
export function lineYAt(points: readonly PlotPoint[], x: number): number | undefined {
  'worklet';
  const first = points[0];
  if (!first || x <= first.x) return first?.y;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a && b && x <= b.x) return b.x === a.x ? b.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return points.at(-1)?.y;
}

// The two helpers below come first: a worklet captures what it calls when it is defined.

/** The round value (whole or not) at a plot x, the scale's ends laid on the plot's edges. */
function valueAt(plotX: number, { left, right }: PlotEdges, { domain: [from, to] }: RoundsAxis): number {
  'worklet';
  return from + ((plotX - left) / (right - left)) * (to - from);
}

/**
 * The whole rounds between two round values, and the gap between labelled ones: the smallest of 1, 2, 5, 10...
 * times a power of ten that keeps the window's labels within `MAX_ROUND_LABELS`. It follows the window's width,
 * which a pan leaves alone, so labels do not renumber while panning.
 */
function viewOf(from: number, to: number): RoundsInView {
  'worklet';
  const wanted = Math.max((to - from) / (MAX_ROUND_LABELS - 1), 1);
  const power = 10 ** Math.floor(Math.log10(wanted));
  // wanted < 10 × power, so the step of 10 always fits and the list is never empty.
  const step = Math.min(...LABEL_STEPS.filter((s) => s * power >= wanted)) * power;
  return { first: Math.ceil(from - EDGE_TOLERANCE), last: Math.floor(to + EDGE_TOLERANCE), step };
}

/** The round, 0-based, nearest to a plot x (before the zoom), never the axis' round 0 of a running total. */
export function roundAt(plotX: number, plot: PlotEdges, axis: RoundsAxis): number {
  if (plot.right <= plot.left) return 0;
  const round = Math.round(valueAt(plotX, plot, axis));
  return Math.min(Math.max(round - 1, 0), axis.last - 1);
}

/** The whole rounds of the axis in view before any zoom. */
export function wholeAxisInView(axis: RoundsAxis): RoundsInView {
  return viewOf(axis.domain[0], axis.domain[1]);
}

/** The whole rounds between the plot's edges at the current zoom, and the gap between labelled ones. */
export function roundsInView(matrix: Matrix4, plot: PlotEdges, axis: RoundsAxis): RoundsInView {
  'worklet';
  if (plot.right <= plot.left) return viewOf(axis.domain[0], axis.domain[1]);
  return viewOf(valueAt(unzoomedX(plot.left, matrix), plot, axis), valueAt(unzoomedX(plot.right, matrix), plot, axis));
}

/** Whether two views show the same whole rounds and label them the same way. */
export function isSameView(a: RoundsInView, b: RoundsInView): boolean {
  'worklet';
  return a.first === b.first && a.last === b.last && a.step === b.step;
}

/**
 * The rounds to label: whole ones on a grid of multiples of the step, within the axis, so labels keep
 * their place while the plot pans. Never empty: the axis' layout shifts when it has no label.
 */
export function roundTicks({ first, last, step }: RoundsInView, axis: RoundsAxis): number[] {
  const to = Math.min(last, axis.last);
  const ticks: number[] = [];
  for (let round = Math.ceil(Math.max(first, axis.first) / step) * step; round <= to; round += step) ticks.push(round);
  return ticks.length > 0 ? ticks : [Math.min(Math.max(first, axis.first), axis.last)];
}

/** Each seat with its line; `series` holds the lines in seat order. */
export function seatLines(seats: readonly Participant[], series: readonly (readonly number[])[]): SeatPoints[] {
  return series.flatMap((points, i) => {
    const seat = seats[i];
    return seat ? [{ seat, points }] : [];
  });
}

/** The lines in their seat order, the leader's moved last so it is drawn on top. */
export function leaderLast(lines: readonly SeatPoints[], leaderId: ParticipantId | undefined): SeatPoints[] {
  return [...lines].sort((a, b) => Number(a.seat.id === leaderId) - Number(b.seat.id === leaderId));
}
