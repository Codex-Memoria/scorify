import { useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { Matrix4 } from '@shopify/react-native-skia';
import type { RoundsAxis } from '@/domain/stats/chart';
import type { PlotEdges, RoundsInView } from '@/features/play/utils/chartGeometry';
import { isSameView, roundsInView, roundTicks, wholeAxisInView } from '@/features/play/utils/chartGeometry';

/**
 * The rounds the chart labels on its axis: whole rounds, few enough to keep room between labels, and some at any zoom.
 * Victory spaces a fixed list of ticks once, whatever the zoom, so the list follows the rounds in view,
 * handed over from the UI thread only when they change.
 */
export function useRoundTicks(zoom: SharedValue<Matrix4>, plot: Pick<SharedValue<PlotEdges>, 'get'>, axis: RoundsAxis): number[] {
  const [view, setView] = useState<RoundsInView>(() => wholeAxisInView(axis));
  // The first reading, and a new axis, may repeat the view held: it then renders nothing.
  const show = (next: RoundsInView): void => setView((held) => (isSameView(held, next) ? held : next));
  useAnimatedReaction(
    () => roundsInView(zoom.get(), plot.get(), axis),
    (now, before) => {
      if (!before || !isSameView(now, before)) scheduleOnRN(show, now);
    }
  );
  return roundTicks(view, axis);
}
