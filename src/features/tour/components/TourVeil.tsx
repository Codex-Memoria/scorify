import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { veilBands } from '@/features/tour/utils/veilBands';
import type { Rect } from '@/lib/rect';
import { useTheme } from '@/theme/ThemeProvider';

/** The cut-out the veil leaves bare, and the layer it dims around it. */
export interface TourVeilProps {
  readonly cutOut: Readonly<Rect>;
  readonly layerSize: Readonly<Pick<Rect, 'width' | 'height'>>;
}

/** The test id of the tap detector over the cut-out, which a test finds in the gesture handlers. */
export const CUTOUT_TAP_ID = 'tour-cutout-tap';

/**
 * Dims the layer around the cut-out with four plain views, no drawing library for a rectangle, outlines the cut-out, and holds the touches
 * inside it with an invisible view under a tap detector: react-native-gesture-handler gives a touch on a view with no gesture of its own to
 * the screen under it.
 */
export function TourVeil({ cutOut, layerSize }: Readonly<TourVeilProps>): React.JSX.Element {
  const th = useTheme();
  const { top, bottom, left, right } = veilBands(cutOut, layerSize);
  const holdTouches = Gesture.Tap().withTestId(CUTOUT_TAP_ID);
  const place = (band: Readonly<Rect>): ViewStyle => ({ position: 'absolute', left: band.x, top: band.y, width: band.width, height: band.height });
  const style = (band: Readonly<Rect>): ViewStyle => ({ ...place(band), backgroundColor: th.colors.scrim });
  // The veil is no darker than a black page: the outline is what marks the target on every theme.
  const ring: ViewStyle = { ...place(cutOut), borderWidth: th.border.regular, borderColor: th.colors.outline };
  return (
    <>
      <View style={style(top)} />
      <View style={style(bottom)} />
      <View style={style(left)} />
      <View style={style(right)} />
      <View testID="tour-cutout-ring" pointerEvents="none" style={ring} />
      <GestureDetector gesture={holdTouches}>
        <View testID="tour-cutout-guard" aria-hidden style={place(cutOut)} />
      </GestureDetector>
    </>
  );
}
