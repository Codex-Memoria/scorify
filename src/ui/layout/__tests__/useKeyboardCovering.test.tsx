import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { KeyboardEvent } from 'react-native';
import { DeviceEventEmitter, Keyboard, Platform } from 'react-native';
import { useKeyboardCover, useKeyboardCovering } from '@/ui/layout/useKeyboardCovering';

const WINDOW_HEIGHT_PT = 740;
/** The length Android's events never give, taken as the keyboard's usual one. */
const USUAL_TRANSITION_MS = 250;

/** What the system gives with the frame: iOS the length of its animation, Android a duration of 0. */
const keyboardEvent = (height: number, screenY = WINDOW_HEIGHT_PT - height, durationMs = USUAL_TRANSITION_MS): KeyboardEvent => {
  const frame = { height, screenY, screenX: 0, width: 360 };
  return { duration: durationMs, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame, isEventFromThisApp: true };
};

const emit = (name: string, event: KeyboardEvent): Promise<void> => act(async () => void DeviceEventEmitter.emit(name, event));

afterEach(() => {
  jest.restoreAllMocks();
});

describe.each([
  ['ios', 'keyboardWillShow', 'keyboardWillHide', ['keyboardDidShow', 'keyboardDidHide']],
  ['android', 'keyboardDidShow', 'keyboardDidHide', ['keyboardWillShow', 'keyboardWillHide']],
] as const)('useKeyboardCovering on %s', (os, show, hide, otherPlatform) => {
  it('covers the window from the show event to the hide event', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const { result } = await renderHook(useKeyboardCovering);
    expect(result.current).toBe(false);

    await emit(show, keyboardEvent(259));
    expect(result.current).toBe(true);

    await emit(hide, keyboardEvent(0));
    expect(result.current).toBe(false);
  });

  it.each([
    ['an empty frame', keyboardEvent(0)],
    ['a frame at the top of the screen', keyboardEvent(259, 0)],
  ])('does not cover the window when the keyboard reports %s', async (_frame, event) => {
    jest.replaceProperty(Platform, 'OS', os);
    const { result } = await renderHook(useKeyboardCovering);

    await emit(show, event);

    expect(result.current).toBe(false);
  });

  it('covers the window when the keyboard is already up at mount', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(keyboardEvent(259).endCoordinates);

    const { result } = await renderHook(useKeyboardCovering);

    expect(result.current).toBe(true);
  });

  it('takes the length of the move the system announces, the usual one when it gives none', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const { result } = await renderHook(useKeyboardCover);
    expect(result.current.durationMs).toBe(USUAL_TRANSITION_MS);

    await emit(show, keyboardEvent(259, undefined, 400));
    expect(result.current.durationMs).toBe(400);

    await emit(hide, keyboardEvent(0, undefined, 300));
    expect(result.current.durationMs).toBe(300);

    await emit(show, keyboardEvent(259, undefined, 0));
    expect(result.current.durationMs).toBe(USUAL_TRANSITION_MS);
  });

  it('ignores the events of the other platform', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const registered: string[] = [];
    const register = Keyboard.addListener.bind(Keyboard);
    jest.spyOn(Keyboard, 'addListener').mockImplementation((event, listener) => {
      registered.push(event);
      return register(event, listener);
    });
    await renderHook(useKeyboardCovering);

    expect(otherPlatform.filter((event) => registered.includes(event))).toEqual([]);
  });

  it('stops listening once unmounted', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const subscriptions: { remove: jest.Mock }[] = [];
    jest.spyOn(Keyboard, 'addListener').mockImplementation(() => {
      const subscription = { remove: jest.fn() };
      subscriptions.push(subscription);
      return subscription;
    });
    const { unmount } = await renderHook(useKeyboardCovering);

    await unmount();

    expect(subscriptions.map((subscription) => subscription.remove.mock.calls.length)).toEqual([1, 1]);
  });
});
