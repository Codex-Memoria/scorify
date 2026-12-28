import type { LayoutChangeEvent } from 'react-native';
import type { PanGesture } from 'react-native-gesture-handler';
import { usePanGesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { shouldDismissSheet, SWIPE_ACTIVATION_PT } from './sheetSwipe';

/** The testID of the sheet's swipe gesture, which Gesture Handler's Jest controller finds it by. */
export const SHEET_SWIPE_TEST_ID = 'sheet-swipe';

/** Settles back without overshooting: past its place, a bottom sheet would show the screen under its edge. */
const SPRING_BACK = { damping: 28, stiffness: 320, overshootClamping: true } as const;

/** What a sheet needs to be swiped: the gesture its header zone carries, its moving style, and the layout callback that measures its height. */
export interface SheetSwipe {
  readonly gesture: PanGesture;
  readonly panelStyle: ReturnType<typeof useAnimatedStyle>;
  readonly onPanelLayout: (event: LayoutChangeEvent) => void;
}

/**
 * A pan that moves a sheet with the finger and calls `onDismiss` past the threshold of `shouldDismissSheet`, else springs it back
 * (at once with reduced motion); a dismissed sheet plays no exit, the window's fade takes over (decision 0013).
 */
export function useSheetSwipe(onDismiss: () => void, { enabled }: Readonly<{ enabled: boolean }>): SheetSwipe {
  const shouldReduceMotion = useReducedMotion();
  const offsetPt = useSharedValue(0);
  const heightPt = useSharedValue(0);
  const fingerDownYPt = useSharedValue(0);
  const gesture = usePanGesture({
    testID: SHEET_SWIPE_TEST_ID,
    enabled,
    // Vertical movement takes over; a mostly sideways one fails, so a horizontal gesture on the header is left alone.
    activeOffsetY: [-SWIPE_ACTIVATION_PT, SWIPE_ACTIVATION_PT],
    failOffsetX: [-SWIPE_ACTIVATION_PT, SWIPE_ACTIVATION_PT],
    // The travel is read off the finger's place on the window since touch-down, not off `translationY`, which restarts
    // from the point where the pan activated and so loses the first frames of a fast swipe (RNGH Android PanGestureHandler.activate).
    onBegin: (event) => {
      fingerDownYPt.set(event.absoluteY);
    },
    // Down one for one, up not at all: a lifted sheet would show the dimmed screen under its bottom edge.
    onUpdate: (event) => {
      offsetPt.set(Math.max(event.absoluteY - fingerDownYPt.get(), 0));
    },
    onDeactivate: (event) => {
      const release = { translationPt: event.absoluteY - fingerDownYPt.get(), velocityPtPerS: event.velocityY, heightPt: heightPt.get() };
      if (!event.canceled && shouldDismissSheet(release)) scheduleOnRN(onDismiss);
      else offsetPt.set(shouldReduceMotion ? 0 : withSpring(0, SPRING_BACK));
    },
  });
  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offsetPt.get() }] }));
  const onPanelLayout = (event: LayoutChangeEvent): void => {
    heightPt.set(event.nativeEvent.layout.height);
  };
  return { gesture, panelStyle, onPanelLayout };
}
