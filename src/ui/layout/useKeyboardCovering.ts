import { useEffect, useState } from 'react';
import type { KeyboardEvent, KeyboardEventName, KeyboardMetrics, PlatformOSType } from 'react-native';
import { Keyboard, Platform } from 'react-native';

/** Whether the keyboard covers the window, and how long its last move took. */
export interface KeyboardCover {
  readonly covering: boolean;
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

/** The length of the keyboard's move that `event` announces, or the usual one when the system gives none. */
function durationOf({ duration }: KeyboardEvent): number {
  return duration > 0 ? duration : USUAL_TRANSITION_MS;
}

/**
 * Whether the keyboard covers the window, from its show and hide events, with the length of its last move.
 * It is taken to overlap the window: iOS is iPhone-only, Android multi-window is not handled.
 */
export function useKeyboardCover(): KeyboardCover {
  const [cover, setCover] = useState<KeyboardCover>(() => {
    const frame = Keyboard.metrics();
    return { covering: frame ? covers(frame) : false, durationMs: USUAL_TRANSITION_MS };
  });
  useEffect(() => {
    const [show, hide] = keyboardEventsOf(Platform.OS);
    const shown = Keyboard.addListener(show, (event: KeyboardEvent) =>
      setCover({ covering: covers(event.endCoordinates), durationMs: durationOf(event) })
    );
    const hidden = Keyboard.addListener(hide, (event: KeyboardEvent) => setCover({ covering: false, durationMs: durationOf(event) }));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return cover;
}

/** Whether the keyboard covers the window; `useKeyboardCover` says as much of how it moves. */
export function useKeyboardCovering(): boolean {
  return useKeyboardCover().covering;
}
