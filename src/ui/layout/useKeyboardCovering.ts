import { useEffect, useState } from 'react';
import type { KeyboardEvent, KeyboardEventName, KeyboardMetrics, PlatformOSType } from 'react-native';
import { Keyboard, Platform } from 'react-native';
import { useNumberEntry } from '@/ui/keyboard/NumberEntryProvider';

/** Whether a keyboard takes the bottom of the window, and how long its last move took. */
export interface KeyboardCover {
  /** The phone's keyboard is up, or the app's own pad, which the page makes room for in the same way. */
  readonly covering: boolean;
  /** How much of the window the phone's keyboard lies over; the app's pad is part of the page and lies over nothing. */
  readonly heightPt: number;
  readonly durationMs: number;
}

/** Android's keyboard events carry a duration of 0 and come after the animation, which a follower can then only imitate: its usual length. */
const USUAL_TRANSITION_MS = 250;

/** iOS announces the keyboard before it moves, so followers move with it; Android only after. */
function keyboardEventsOf(os: PlatformOSType): readonly [KeyboardEventName, KeyboardEventName] {
  return os === 'ios' ? ['keyboardWillShow', 'keyboardWillHide'] : ['keyboardDidShow', 'keyboardDidHide'];
}

/** An empty frame covers nothing, nor does one at the top of the screen (iOS cross-fade, where KeyboardAvoidingView pads 0 too). */
function covers({ height, screenY }: KeyboardMetrics): boolean {
  return height > 0 && screenY > 0;
}

function coveredPt(frame: KeyboardMetrics): number {
  return covers(frame) ? frame.height : 0;
}

/** The length of the keyboard's move that `event` announces, or the usual one when the system gives none. */
function durationOf({ duration }: KeyboardEvent): number {
  return duration > 0 ? duration : USUAL_TRANSITION_MS;
}

/**
 * Whether a keyboard covers the window, from the phone's show and hide events and the app's pad, with the length of its last move.
 * It is taken to overlap the window: iOS is iPhone-only, Android multi-window is not handled.
 */
export function useKeyboardCover(): KeyboardCover {
  const [cover, setCover] = useState<KeyboardCover>(() => {
    const frame = Keyboard.metrics();

    return { covering: frame ? covers(frame) : false, heightPt: frame ? coveredPt(frame) : 0, durationMs: USUAL_TRANSITION_MS };
  });
  useEffect(() => {
    const [show, hide] = keyboardEventsOf(Platform.OS);
    const shown = Keyboard.addListener(show, (event: KeyboardEvent) =>
      setCover({ covering: covers(event.endCoordinates), heightPt: coveredPt(event.endCoordinates), durationMs: durationOf(event) })
    );
    const hidden = Keyboard.addListener(hide, (event: KeyboardEvent) => setCover({ covering: false, heightPt: 0, durationMs: durationOf(event) }));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  const isPadUp = useNumberEntry()?.isOnPad === true;

  return isPadUp ? { ...cover, covering: true } : cover;
}

/** Whether a keyboard covers the window; `useKeyboardCover` says as much of how it moves. */
export function useKeyboardCovering(): boolean {
  return useKeyboardCover().covering;
}
