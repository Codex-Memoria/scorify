import { jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import type { HostElement } from './hostElements';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';
import { keyTouchId } from '@/ui/keyboard/useKeyTouch';

/** A finger on a key of the app: it lifts, or the system takes its touch over, as for its back gesture. */
export interface KeyTouch {
  readonly lift: () => void;
  readonly cancel: () => void;
}

/** Longer than two touches the screen reads of one finger, for tests on the fake clock. */
const BETWEEN_TOUCHES_MS = 200;

/** The key called `name`, if it is on screen. */
export const numberKey = (name: string): HostElement | null => screen.queryByRole('keyboardkey', { name });

/** Puts a finger down on the key called `name`, as the device tells it; to be run in an `act`. */
export function landOnKey(name: string): KeyTouch {
  jest.advanceTimersByTime(BETWEEN_TOUCHES_MS);
  const touch = createGestureController(keyTouchId(name));
  touch.begin();
  handOver();

  return {
    lift: () => {
      touch.activate();
      touch.end();
      handOver();
    },
    cancel: () => {
      touch.cancel();
      handOver();
    },
  };
}

/** Gives JavaScript the touches the UI thread has read, which wait in a microtask the fake clock holds. */
function handOver(): void {
  jest.advanceTimersByTime(0);
}

/** Taps the key called `name`. */
export function pressKey(name: string): Promise<void> {
  return act(async () => landOnKey(name).lift());
}
