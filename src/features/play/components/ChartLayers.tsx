import React, { useEffect, useMemo } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue } from 'react-native-reanimated';
import type { Matrix4, SkFont } from '@shopify/react-native-skia';
import { DashPathEffect, Group, Path, Line as SkiaLine, Text as SkiaText, rect, usePathValue, vec } from '@shopify/react-native-skia';
import type { CartesianChartRenderArg, PointsArray } from 'victory-native';
import type { ParticipantId } from '@/domain/game/ids';
import { useT } from '@/i18n';
import { strokeOn } from '@/theme/color';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import type { PlotPoint, SeatPoints } from '@/features/play/utils/chartGeometry';
import { zoomedX, zoomedY } from '@/features/play/utils/chartGeometry';

/** One row of the chart's data: the round, then each seat's value keyed by its id. */
export type ChartRow = Record<string, number>;

/** What the plot draws, where, and the zoom that moves its rounds. */
export interface ChartLayersProps {
  readonly plot: CartesianChartRenderArg<ChartRow, string>;
  readonly lines: readonly SeatPoints[];
  readonly leaderId: ParticipantId | undefined;
  readonly dashed: ReadonlySet<ParticipantId>;
  readonly selected: number;
  readonly target: number | undefined;
  readonly font: SkFont | null;
  /** Victory's zoom on both axes: it places the points, never scales the strokes. */
  readonly zoom: SharedValue<Matrix4>;
  /** Gets each line's canvas points, in the order of `lines`, for the avatars that end them. */
  readonly drawn: SharedValue<readonly (readonly PlotPoint[])[]>;
}

interface TargetLineProps {
  readonly plot: ChartLayersProps['plot'];
  readonly target: number;
  readonly font: SkFont | null;
  readonly zoom: SharedValue<Matrix4>;
}

interface MarkedRoundProps {
  readonly x: number;
  readonly top: number;
  readonly bottom: number;
  readonly zoom: SharedValue<Matrix4>;
}

interface ZoomedLineProps {
  readonly points: readonly PlotPoint[];
  readonly zoom: SharedValue<Matrix4>;
  readonly color: string;
  readonly widthPt: number;
  readonly dashed: boolean;
}

// Thin lines at every zoom and text size: only the labels grow.
const LINE_WIDTH_PT = 1.5;
const LEAD_LINE_WIDTH_PT = 2.5;
const MARK_WIDTH_PT = 1;
/** A repeated colour's line is dashed, so two seats of one colour stay told apart. */
const LINE_DASHES = [6, 5];
const MARK_DASHES = [3, 3];
/** The axes' labels, at ×1 text. */
export const AXIS_FONT_SIZE_PT = 10;
const TARGET_LABEL_INSET_PT = 4;

/**
 * What the plot draws, clipped to it: the target line, the marked round, then each seat's line, the leader's
 * last. Drawn outside Victory's zoomed group, with the zoom applied to the points: under the group's matrix
 * the strokes widened with the zoom.
 */
export function ChartLayers({ plot, lines, leaderId, dashed, selected, target, font, zoom, drawn }: Readonly<ChartLayersProps>): React.JSX.Element {
  const th = useTheme();
  const { points, chartBounds, xScale } = plot;
  const { left, top, right, bottom } = chartBounds;
  // Plain numbers, which the worklets below copy once rather than at every frame.
  const placed = useMemo(() => lines.map(({ seat }) => plotPoints(points[seat.id] ?? [])), [lines, points]);
  useEffect(() => drawn.set(placed), [drawn, placed]);
  return (
    <Group clip={rect(left, top, right - left, bottom - top)}>
      {target === undefined ? null : <TargetLine plot={plot} target={target} font={font} zoom={zoom} />}
      <MarkedRound x={xScale(selected + 1)} top={top} bottom={bottom} zoom={zoom} />
      {lines.map(({ seat }, i) => (
        <ZoomedLine
          key={seat.id}
          points={placed[i] ?? []}
          zoom={zoom}
          // A pale palette colour is deepened on the card until the line stands out at 3:1 (WCAG 1.4.11).
          color={strokeOn(playerColor(th, seat.color).bg, th.colors.surface, th.colors.text)}
          widthPt={seat.id === leaderId ? LEAD_LINE_WIDTH_PT : LINE_WIDTH_PT}
          dashed={dashed.has(seat.id)}
        />
      ))}
    </Group>
  );
}

/** Victory's points of a line on the canvas, those with a value. */
function plotPoints(points: PointsArray): PlotPoint[] {
  return points.flatMap((p) => (typeof p.y === 'number' ? [{ x: p.x, y: p.y }] : []));
}

/**
 * The target across the plot, and its value under it, following the zoom on the values: the target often
 * tops the axis, where text above it would be cut off.
 */
function TargetLine({ plot: { chartBounds, yScale }, target, font, zoom }: Readonly<TargetLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { left, right } = chartBounds;
  const y = yScale(target);
  const labelDropPt = (font?.getSize() ?? AXIS_FONT_SIZE_PT) + TARGET_LABEL_INSET_PT;
  const p1 = useDerivedValue(() => vec(left, zoomedY(y, zoom.get())));
  const p2 = useDerivedValue(() => vec(right, zoomedY(y, zoom.get())));
  const labelY = useDerivedValue(() => zoomedY(y, zoom.get()) + labelDropPt);
  return (
    <>
      <SkiaLine p1={p1} p2={p2} color={th.colors.accentStrong} strokeWidth={MARK_WIDTH_PT} />
      <SkiaText x={left + TARGET_LABEL_INSET_PT} y={labelY} text={tr.chart.target(target)} font={font} color={th.colors.accentStrong} />
    </>
  );
}

/** The dashed upright at the round read out, following the zoom. */
function MarkedRound({ x, top, bottom, zoom }: Readonly<MarkedRoundProps>): React.JSX.Element {
  const th = useTheme();
  const p1 = useDerivedValue(() => vec(zoomedX(x, zoom.get()), top));
  const p2 = useDerivedValue(() => vec(zoomedX(x, zoom.get()), bottom));
  return (
    <SkiaLine p1={p1} p2={p2} color={th.colors.text} strokeWidth={MARK_WIDTH_PT}>
      <DashPathEffect intervals={MARK_DASHES} />
    </SkiaLine>
  );
}

/** A seat's line, rebuilt on the UI thread as the zoom moves its points, so its stroke keeps its width. */
function ZoomedLine({ points, zoom, color, widthPt, dashed }: Readonly<ZoomedLineProps>): React.JSX.Element {
  const path = usePathValue((builder) => {
    'worklet';
    const matrix = zoom.get();
    points.forEach((p, i) => {
      const x = zoomedX(p.x, matrix);
      const y = zoomedY(p.y, matrix);
      if (i === 0) builder.moveTo(x, y);
      else builder.lineTo(x, y);
    });
  });
  return (
    <Path path={path} style="stroke" color={color} strokeWidth={widthPt} strokeJoin="round" strokeCap="round">
      {dashed ? <DashPathEffect intervals={LINE_DASHES} /> : null}
    </Path>
  );
}
