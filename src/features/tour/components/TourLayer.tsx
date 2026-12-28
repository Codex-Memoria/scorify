import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { HeldLayerState } from '@/domain/tour/tourLayerState';
import type { TourState } from '@/domain/tour/tourState';
import { TourBubble } from '@/features/tour/components/TourBubble';
import { TourVeil } from '@/features/tour/components/TourVeil';
import { useLayerFrame } from '@/features/tour/hooks/useLayerFrame';
import { useTourLayer } from '@/features/tour/hooks/useTourLayer';
import { clipRect, padRect, relativeRect } from '@/lib/rect';
import { useTheme } from '@/theme/ThemeProvider';

/** The tour state to show and how the layer holds the screen. */
export interface TourLayerProps {
  /** The tour to show, at the step it is on. */
  readonly state: Readonly<TourState>;
  /** `bubble` over the step's screen, `blocked` over any other the tour holds, which it dims whole. */
  readonly mode: HeldLayerState;
}

/** The overlay the tour adds over the app: a veil with a cut-out around the real target, and the bubble (decision 0029). */
export function TourLayer({ state, mode }: Readonly<TourLayerProps>): React.JSX.Element {
  const th = useTheme();
  const layer = useTourLayer(state, mode);
  const { ref, measure, frame } = useLayerFrame();
  const holeInLayer = layer.hole && frame ? { hole: relativeRect(layer.hole, frame), size: frame } : undefined;
  const cutOut = holeInLayer && clipRect(padRect(holeInLayer.hole, th.space.sm), holeInLayer.size);
  return (
    // Not collapsable: Android flattens a layout-only view, and this one is measured and takes the touches.
    <View
      ref={ref}
      onLayout={measure}
      style={StyleSheet.absoluteFill}
      collapsable={false}
      accessibilityViewIsModal
      onAccessibilityEscape={layer.onQuit}
    >
      {holeInLayer && cutOut ? (
        <>
          <TourVeil cutOut={cutOut} layerSize={holeInLayer.size} />
          <TourBubble content={layer} cutOut={cutOut} layerSize={holeInLayer.size} />
        </>
      ) : (
        // Dimmed whole while the target is not on screen: a layer that holds the touches is always seen.
        <View style={[StyleSheet.absoluteFill, { backgroundColor: th.colors.scrim }]} />
      )}
    </View>
  );
}
