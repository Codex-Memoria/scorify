import { describe, expect, it } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { SharedValue } from 'react-native-reanimated';
import { useSharedValue } from 'react-native-reanimated';
import type { Matrix4 } from '@shopify/react-native-skia';
import { roundsAxis } from '@/domain/stats/chart';
import { useRoundTicks } from '@/features/play/hooks/useRoundTicks';
import type { PlotEdges } from '@/features/play/utils/chartGeometry';
import { zoomMatrix } from '@/features/play/utils/chartZoom';

/** A plot of 190 points puts 10 on each round of the scale 1 to 20; this zoom fills it with rounds 10 to 12. */
const PLOT: PlotEdges = { left: 0, right: 190 };
const ROUNDS_10_TO_12 = zoomMatrix(9.5, -855, 1, 0);
const WHOLE_GAME = zoomMatrix(1, 0, 1, 0);

interface TicksWithZoom {
  readonly zoom: SharedValue<Matrix4>;
  readonly plot: SharedValue<PlotEdges>;
  readonly ticks: readonly number[];
}

/** The ticks of 20 rounds of points, with the zoom and the plot's edges (unmeasured) a test moves. */
function useTwentyRoundTicks(): TicksWithZoom {
  const zoom = useSharedValue<Matrix4>(WHOLE_GAME);
  const plot = useSharedValue<PlotEdges>({ left: 0, right: 0 });
  return { zoom, plot, ticks: useRoundTicks(zoom, plot, roundsAxis('round', 20)) };
}

describe('useRoundTicks', () => {
  it('labels the whole game before the plot is measured', async () => {
    const { result } = await renderHook(useTwentyRoundTicks);

    expect(result.current.ticks).toEqual([5, 10, 15, 20]);
  });

  it('labels the whole rounds in view once the plot is zoomed', async () => {
    const { result } = await renderHook(useTwentyRoundTicks);

    result.current.plot.set(PLOT);
    result.current.zoom.set(ROUNDS_10_TO_12);

    await waitFor(() => expect(result.current.ticks).toEqual([10, 11, 12]));
  });

  it('labels the whole game again once the zoom is back', async () => {
    const { result } = await renderHook(useTwentyRoundTicks);
    result.current.plot.set(PLOT);
    result.current.zoom.set(ROUNDS_10_TO_12);
    await waitFor(() => expect(result.current.ticks).toEqual([10, 11, 12]));

    result.current.zoom.set(WHOLE_GAME);

    await waitFor(() => expect(result.current.ticks).toEqual([5, 10, 15, 20]));
  });
});
