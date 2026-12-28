import React, { useEffect, useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { AccessibilityActionEvent } from 'react-native';
import type { ComposedGesture } from 'react-native-gesture-handler';
import { Gesture } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';
import { useAnimatedReaction, useSharedValue } from 'react-native-reanimated';
import type { SkFont } from '@shopify/react-native-skia';
import { useFont } from '@shopify/react-native-skia';
import { CartesianChart, useChartTransformState } from 'victory-native';
import type { ChartMode, RoundsAxis } from '@/domain/stats/chart';
import { repeatedColors } from '@/domain/stats/chart';
import type { ParticipantId } from '@/domain/game/ids';
import { traitsOf } from '@/domain/game/calculators';
import { ranking } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { fontAssets } from '@/theme/fonts';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { playerColor } from '@/theme/themes';
import type { PlotPoint, SeatPoints } from '@/features/play/utils/chartGeometry';
import { leaderLast, MAX_ROUND_LABELS, plotSeries, roundAt, seatLines, unzoomedX } from '@/features/play/utils/chartGeometry';
import type { PlotBox, ZoomLimits } from '@/features/play/utils/chartZoom';
import { doubleTapZoom, keptInPlot, withWholeValues, zoomLimits } from '@/features/play/utils/chartZoom';
import { useRoundTicks } from '@/features/play/hooks/useRoundTicks';
import { roundReadout } from '@/features/play/utils/roundReadout';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Segmented } from '@/ui/forms/Segmented';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';
import type { ChartRow } from './ChartLayers';
import { AXIS_FONT_SIZE_PT, ChartLayers } from './ChartLayers';
import { LineEnds } from './LineEnds';
import { RoundReadout } from './RoundReadout';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';

/** The game whose scores are drawn, and the round read out. */
export interface ScoreChartProps {
  readonly game: Game;
  /** The round marked from outside, 0-based; the chart keeps its own choice without it. */
  readonly selectedRound?: number | undefined;
  readonly onSelectRound?: (at: number) => void;
  /** Makes the chart the place the guided tour points at. */
  readonly tourTarget?: TourTargetProps;
}

interface ChartPlotProps {
  readonly game: Game;
  /** How the game names its rounds. */
  readonly words: RoundWording;
  readonly mode: ChartMode;
  readonly leaderId: ParticipantId | undefined;
  /** The round marked on the plot and read out under it, 0-based. */
  readonly selected: number;
  readonly onSelect: (at: number) => void;
}

/** The chart's zoom on both axes, the plot it is kept within, and its gestures. */
interface BoundedZoom {
  // Victory names this type in its hook only.
  readonly state: TransformState;
  readonly plot: SharedValue<PlotBox>;
  readonly gestures: ReturnType<typeof Gesture.Exclusive>;
}

/** Victory's transform state: its matrix, and the matrix a gesture starts from. */
type TransformState = ReturnType<typeof useChartTransformState>['state'];

/** The axes the zoom is bounded on: the rounds, and the values' ends. */
type ValuesAxis = Pick<PlotData, 'axis' | 'minV' | 'maxV'>;

/** What the plot draws, worked out from the game (usePlotData). */
interface PlotData {
  readonly lines: readonly SeatPoints[];
  readonly data: ChartRow[];
  readonly dashed: ReadonlySet<ParticipantId>;
  readonly axis: RoundsAxis;
  readonly target: number | undefined;
  readonly minV: number;
  readonly maxV: number;
}

/** How far each screen-reader action moves the marked round. */
const A11Y_STEPS: Readonly<Record<string, number>> = { increment: 1, decrement: -1 };

const PLOT_HEIGHT_PT = 280;
const VALUE_LABELS = 4;
// Victory types the axes as a mutable list.
const BOTH_AXES: ('x' | 'y')[] = ['x', 'y'];
/**
 * Pinch and drag on both axes, kept within the plot (keptInPlot): the values stay put until zoomed in. A drag
 * on the plot does not scroll the page whatever its axes: Victory's pan takes every direction (measured on Android).
 */
const TRANSFORM_CONFIG = { pinch: { dimensions: BOTH_AXES }, pan: { dimensions: BOTH_AXES } };
/** Room on the right of the plot for the avatars that end the lines. */
const LINE_END_GAP_PT = 6;

/**
 * Each seat's running total or points per round as a thin line ending on the seat's avatar, on Victory
 * Native XL's axes and scales; a round chosen on the plot, the last until another is, is read out under it.
 */
export function ScoreChart({ game, selectedRound, onSelectRound, tourTarget }: Readonly<ScoreChartProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const [mode, setMode] = useState<ChartMode>('cumul');
  // A round taken back falls back to the last one, as a new round does until another is chosen.
  const [ownChoice, setOwnChoice] = useState<number | null>(null);
  const chosen = selectedRound ?? ownChoice;
  const setChosen = onSelectRound ?? setOwnChoice;
  const selected = chosen !== null && chosen < game.rounds.length ? chosen : game.rounds.length - 1;
  const round = game.rounds[selected];
  // The leader's line is drawn on top.
  const leaderId = ranking(game)[0]?.participant.id;
  // The games counted by point, end or match draw the running total alone; the readout gives what each round scored.
  const { runningTotalChart } = traitsOf(game.rulesSnapshot);
  const words = roundWordingOf(tr, game.rulesSnapshot);

  return (
    <Column {...tourTarget} gap="md">
      {runningTotalChart ? null : (
        <Segmented
          label={tr.end.chart}
          options={[
            { value: 'cumul', label: tr.chart.cumulative },
            { value: 'round', label: tr.chart.perRound },
          ]}
          value={mode}
          onChange={setMode}
        />
      )}
      <Card style={{ padding: th.space.sm }}>
        {round === undefined ? (
          <Body muted style={{ padding: th.space.lg }}>
            {words.chartEmpty}
          </Body>
        ) : (
          <ChartPlot game={game} words={words} mode={mode} leaderId={leaderId} selected={selected} onSelect={setChosen} />
        )}
        {round === undefined ? null : <RoundReadout rules={game.rulesSnapshot} round={round.index} rows={roundReadout(game, selected)} />}
      </Card>
    </Column>
  );
}

function ChartPlot({ game, words, mode, leaderId, selected, onSelect }: Readonly<ChartPlotProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { fontScale } = useWindowDimensions();
  const font = useFont(fontAssets[th.fonts.mono], AXIS_FONT_SIZE_PT * fontScale);
  const n = game.rounds.length;
  const { lines, data, dashed, axis, target, minV, maxV } = usePlotData(game, mode, leaderId);
  const avatar = th.size.avatarSm;
  const zoom = useBoundedZoom({ axis, minV, maxV }, onSelect);
  const ticks = useRoundTicks(zoom.state.matrix, zoom.plot, axis);
  // Each line's canvas points, from the plot's layout, which the end avatars follow at any zoom.
  const drawn = useSharedValue<readonly (readonly PlotPoint[])[]>([]);
  const layers = { lines, leaderId, dashed, selected, target, font, zoom: zoom.state.matrix, drawn };
  // Screen readers move the marked round one step at a time, as on a slider.
  const step = (e: AccessibilityActionEvent): void => {
    const by = A11Y_STEPS[e.nativeEvent.actionName] ?? 0;
    onSelect(Math.min(Math.max(selected + by, 0), n - 1));
  };

  return (
    <View
      style={{ height: PLOT_HEIGHT_PT }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={mode === 'cumul' ? words.chartA11y(n) : tr.chart.a11y.round(n)}
      accessibilityValue={{ text: words.scoresAt(game.rounds[selected]?.index ?? selected + 1) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={step}
    >
      <CartesianChart
        data={data}
        xKey="round"
        yKeys={lines.map((l) => l.seat.id)}
        domain={{ x: [axis.domain[0], axis.domain[1]], y: [minV, maxV] }}
        padding={{ right: avatar + LINE_END_GAP_PT }}
        transformState={zoom.state}
        transformConfig={TRANSFORM_CONFIG}
        // victory-native types customGestures with gesture-handler 3's new-API ComposedGesture, while its
        // CartesianChart composes the legacy Gesture builder this value comes from: the cast bridges a type gap only.
        customGestures={zoom.gestures as unknown as ComposedGesture}
        onChartBoundsChange={(b) => zoom.plot.set({ left: b.left, right: b.right, top: b.top, bottom: b.bottom })}
        {...chartAxes(th, tr, words, font, ticks, traitsOf(game.rulesSnapshot).runningTotalChart)}
        renderOutside={(plot) => <ChartLayers plot={plot} {...layers} />}
      >
        {/* Nothing under Victory's zoomed group, whose matrix would widen the strokes: ChartLayers draws the plot. */}
        {() => null}
      </CartesianChart>
      <LineEnds lines={lines} drawn={drawn} zoom={zoom.state.matrix} plot={zoom.plot} gapPt={avatar / 2 + LINE_END_GAP_PT / 2} />
    </View>
  );
}

/** The seats' lines in drawing order, Victory's rows, the dashed seats, the rounds' axis, the target and the value axis' ends. */
function usePlotData(game: Game, mode: ChartMode, leaderId: ParticipantId | undefined): PlotData {
  const th = useTheme();
  const { series, axis, target, minV, maxV } = useMemo(() => plotSeries(game, mode), [game, mode]);
  // Drawn in seat order, the leader last so its thicker line stays on top.
  const lines = useMemo(() => leaderLast(seatLines(game.participants, series), leaderId), [game.participants, series, leaderId]);
  // A row per point of the axis: its x is the round it stands on.
  const data = useMemo(
    () =>
      Array.from({ length: axis.last - axis.first + 1 }, (_, i) =>
        Object.fromEntries([['round', axis.first + i], ...lines.map((l) => [l.seat.id, l.points[i] ?? 0])])
      ),
    [axis, lines]
  );
  // A seat whose colour is already taken gets a dashed line.
  const dashed = repeatedColors(game.participants.map((p) => ({ id: p.id, color: playerColor(th, p.color).bg })));
  return { lines, data, dashed, axis, target, minV, maxV };
}

/**
 * Victory's pinch and pan on both axes, which go unbounded, brought back within `limits`, never past the
 * plot's edges; a tap marks the round under the finger, and a double tap zooms in around it on both axes,
 * then back out (WCAG 2.5.1: the one-finger way to the pinch). A new values' axis (the other view, a new
 * round) takes the values back to the whole game: the band they showed belongs to the old axis.
 */
function useBoundedZoom(values: Readonly<ValuesAxis>, onSelect: (at: number) => void): BoundedZoom {
  const { axis, minV, maxV } = values;
  const { state } = useChartTransformState();
  const plot = useSharedValue<PlotBox>({ left: 0, right: 0, top: 0, bottom: 0 });
  const limits = useMemo(() => zoomLimits(axis, minV, maxV, VALUE_LABELS), [axis, minV, maxV]);
  // Victory builds `state` anew at each render; its matrix and offset are the same shared values throughout.
  const { matrix, offset } = state;
  useKeptInPlot(matrix, plot, limits);
  useWholeValuesOnNewAxis(values, matrix, offset);
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e) => onSelect(roundAt(unzoomedX(e.x, matrix.get()), plot.get(), axis)));
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e) => {
      const next = doubleTapZoom(matrix.get(), e.x, e.y, plot.get(), limits);
      matrix.set(next);
      offset.set(next);
    });
  return { state, plot, gestures: Gesture.Exclusive(doubleTap, tap) };
}

/** The axes in the theme's mono face: a label on the `roundTicks`, plain or as « T3 », four on the values. */
// Victory exports no type for its axes: the shape is inferred, and checked where CartesianChart takes it.
function chartAxes(th: Theme, tr: Dict, words: RoundWording, font: SkFont | null, roundTicks: readonly number[], plainTicks: boolean) {
  const look = { font, labelColor: th.colors.textMuted, lineColor: th.colors.track };
  return {
    // The count equals the most ticks given: Victory thins a longer list to it.
    xAxis: {
      ...look,
      tickValues: [...roundTicks],
      tickCount: MAX_ROUND_LABELS,
      formatXLabel: (v: number) => (plainTicks ? tr.format.short(v) : words.tick(v)),
    },
    // Rescaled: the value labels follow the zoom, which zoomLimits keeps to steps they can write apart.
    yAxis: [{ ...look, tickCount: VALUE_LABELS, enableRescaling: true, formatYLabel: (v: number) => tr.format.short(v) }],
  };
}

/** Brings Victory's unbounded pinch and pan back within `limits` as they move the zoom. */
function useKeptInPlot(matrix: TransformState['matrix'], plot: SharedValue<PlotBox>, limits: ZoomLimits): void {
  useAnimatedReaction(
    () => matrix.get(),
    (m) => {
      const kept = keptInPlot(m, plot.get(), limits);
      if (kept) matrix.set(kept);
    }
  );
}

/**
 * Takes the values back to the whole game on a new axis: `axis` is worked out again for another view or a
 * new round, even when the values' ends stay the same.
 */
function useWholeValuesOnNewAxis(
  { axis, minV, maxV }: Readonly<ValuesAxis>,
  matrix: TransformState['matrix'],
  offset: TransformState['offset']
): void {
  useEffect(() => {
    const whole = withWholeValues(matrix.get());
    matrix.set(whole);
    offset.set(whole);
  }, [axis, minV, maxV, matrix, offset]);
}
