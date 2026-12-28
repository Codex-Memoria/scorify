import { act, fireEvent } from '@testing-library/react-native';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';
import { SHEET_SWIPE_TEST_ID } from '@/ui/feedback/useSheetSwipe';
import type { HostElement } from './hostElements';

/** The height a test lays a sheet out at: Jest measures nothing, and the distance a release must pass depends on it. */
const SHEET_HEIGHT_PT = 400;

/** Gives the panel its height, as the system does once it has measured it. */
export async function layOutSheet(panel: HostElement, heightPt: number = SHEET_HEIGHT_PT): Promise<void> {
  await fireEvent(panel, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: heightPt } } });
}

/** How far the panel is from its place, up or down, as Reanimated's Jest build records the animated style (its own types do not reach it). */
export function sheetOffsetOf(panel: HostElement): number {
  const animated = panel.props.jestAnimatedStyle as { value: { transform?: readonly { translateY?: number }[] } } | undefined;
  return animated?.value.transform?.[0]?.translateY ?? 0;
}

/** Whether a sheet's swipe is attached around `element`: a finger put down on it moves the sheet, and so does not scroll it. */
export function isUnderSheetSwipe(element: HostElement): boolean {
  for (let node = element.parent; node; node = node.parent) {
    if (node.props.handlerTags !== undefined) return true;
  }
  return false;
}

/** Where on the window a test puts the finger down. */
const FINGER_DOWN_Y_PT = 700;

/** How far a fast finger has gone by the first frame the pan sees, where it activates and starts counting its own translation. */
const ACTIVATED_AT_PT = 60;

/**
 * What a device reports for a finger `travelPt` below where it went down. `absoluteY` is the finger on the
 * window. `translationY` counts from where the pan activated, so it falls short of the travel by that distance.
 */
function pointerAt(travelPt: number): { absoluteY: number; translationY: number } {
  return { absoluteY: FINGER_DOWN_Y_PT + travelPt, translationY: Math.max(travelPt - ACTIVATED_AT_PT, 0) };
}

/** A finger on a sheet's header zone: it moves, then lets go. */
export interface SheetDrag {
  /** Moves the finger to `travelPt` below where it went down. */
  readonly to: (travelPt: number) => Promise<void>;
  readonly release: (travelPt: number, velocityPtPerS?: number) => Promise<void>;
  /** The system takes the touch over, as an incoming call or a parent view does. */
  readonly cancel: (travelPt: number) => Promise<void>;
}

/** Puts a finger down on the sheet on screen; it is the library's own stand-in for the touch, with the events a device sends. */
export function touchSheetHeader(): SheetDrag {
  const gesture = createGestureController(SHEET_SWIPE_TEST_ID);
  let moving = false;
  const start = (): void => {
    if (moving) return;
    gesture.begin(pointerAt(0));
    gesture.activate(pointerAt(0));
    moving = true;
  };
  return {
    to: (travelPt) =>
      act(async () => {
        start();
        gesture.update(pointerAt(travelPt));
      }),
    release: (travelPt, velocityPtPerS = 0) =>
      act(async () => {
        start();
        gesture.end({ ...pointerAt(travelPt), velocityY: velocityPtPerS });
      }),
    cancel: (travelPt) =>
      act(async () => {
        start();
        gesture.cancel(pointerAt(travelPt));
      }),
  };
}

/** A finger that goes straight down `travelPt` and lets go at `velocityPtPerS`. */
export function swipeSheetDown(travelPt: number, velocityPtPerS = 0): Promise<void> {
  return touchSheetHeader().release(travelPt, velocityPtPerS);
}
