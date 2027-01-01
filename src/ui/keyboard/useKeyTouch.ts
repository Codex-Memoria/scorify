import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { TapGesture } from 'react-native-gesture-handler';
import { useTapGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { useGhostPress } from '@/ui/buttons/useGhostPress';
import { useHeldStep } from '@/ui/buttons/useHeldStep';

/** What a key called `label` does with a finger. */
export interface KeyTouchOptions {
  readonly label: string;
  readonly onPress: () => void;
  /**
   * Undoes the press, for a key that acts as the finger lands: called when the finger slides away, or was the start of a system
   * gesture. A key without it acts as the finger lifts.
   */
  readonly onTakeBack?: (() => void) | undefined;
  /** Presses again and again while held, as a phone's erase key does. */
  readonly isRepeating?: boolean | undefined;
  /** How far around the key a finger still lands on it: up to its neighbours, for a touch between two keys not to be lost. */
  readonly reachPt: number;
}

/** The gesture a key carries, and whether a finger is on it. */
export interface KeyTouch {
  readonly gesture: TapGesture;
  readonly pressed: boolean;
}

/** A finger may rest on a key as long as it likes: a tap gesture would give it up after half a second. */
const LONGEST_PRESS_MS = 60_000;
/** How far a finger may roll from where it landed and still press the key, which it can leave by a hair when it lands on its edge. */
const MAX_ROLL_PT = 24;
/** How long a finger holds a repeating key before it presses again: the time a phone takes for a long press. */
const REPEAT_AFTER_MS = 500;

/** The testID of a key's gesture, which Gesture Handler's Jest controller finds it by. */
export function keyTouchId(label: string): string {
  return `key-${label}`;
}

/**
 * The touches of a key, from a native gesture: React Native follows one finger at a time, and Android hands it the second of two thumbs as
 * if it were on the first one's key.
 */
export function useKeyTouch({ label, onPress, onTakeBack, isRepeating = false, reachPt }: Readonly<KeyTouchOptions>): KeyTouch {
  const isGhost = useGhostPress();
  const [pressed, setPressed] = useState(false);
  const isCounted = useRef(false);
  useRepeatWhileHeld(pressed && isRepeating, () => {
    // What a held key has done stays done, wherever the finger lifts.
    isCounted.current = false;
    onPress();
  });
  const land = (timestamp: number): void => {
    setPressed(true);
    isCounted.current = !isGhost({ nativeEvent: { timestamp } });
    if (isCounted.current && onTakeBack) onPress();
  };
  const leave = (isCanceled: boolean): void => {
    setPressed(false);
    if (!isCounted.current) return;
    if (isCanceled) onTakeBack?.();
    else if (!onTakeBack) onPress();
  };
  const gesture = useTapGesture({
    testID: keyTouchId(label),
    maxDuration: LONGEST_PRESS_MS,
    hitSlop: reachPt,
    shouldCancelWhenOutside: false,
    maxDistance: MAX_ROLL_PT,
    // Timed on the UI thread, as the touch begins: a busy JavaScript thread hands over at once two presses made well apart.
    onBegin: () => {
      scheduleOnRN(land, Date.now());
    },
    onFinalize: ({ canceled }) => {
      scheduleOnRN(leave, canceled);
    },
  });

  return { gesture, pressed };
}

/** Steps as the app's −/+ buttons do, once a finger has stayed on the key for the time of a long press. */
function useRepeatWhileHeld(isHeld: boolean, onStep: () => void): void {
  const { onLongPress, onPressOut } = useHeldStep(onStep, false);
  const start = useEffectEvent(onLongPress);
  const stop = useEffectEvent(onPressOut);
  useEffect(() => {
    if (!isHeld) return undefined;
    const timer = setTimeout(() => start(), REPEAT_AFTER_MS);

    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [isHeld]);
}
