import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { KeyboardEvent } from 'react-native';
import { Keyboard, Platform } from 'react-native';
import { TestProviders } from '@/test/render';
import { withInsets } from '@/test/withInsets';
import { TabBarProvider } from '@/ui/layout/TabBarProvider';
import { useFooterPaddingBottom } from '@/ui/layout/useFooterPaddingBottom';

const HOME_INDICATOR_PT = 34;
const OWN_PT = 4;
/** Under the box in the classic theme: the 12 pt gap kept to the button's visible bottom, and its 2 pt shadow that hangs below the box. */
const KEYBOARD_CLEARANCE_PT = 14;

const Insets = withInsets({ bottom: HOME_INDICATOR_PT }, { width: 360, height: 740 });
const wrapper = ({ children }: { readonly children: React.ReactNode }): React.JSX.Element => (
  <TestProviders>
    <Insets>{children}</Insets>
  </TestProviders>
);
/** What the system gives with the frame: iOS the length of its animation, Android a duration of 0. */
const keyboardEvent = (height: number, screenY = 740 - height, durationMs = 250): KeyboardEvent => {
  const frame = { height, screenY, screenX: 0, width: 360 };
  return { duration: durationMs, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame, isEventFromThisApp: true };
};
const TOP_PT = 16;
const useFooterPadding = (): number => useFooterPaddingBottom(OWN_PT, TOP_PT).paddingBottomPt;
const useFooterTransition = (): number => useFooterPaddingBottom(OWN_PT, TOP_PT).transitionMs;
const onTabBar = ({ children }: { readonly children: React.ReactNode }): React.JSX.Element => (
  <TabBarProvider>{wrapper({ children })}</TabBarProvider>
);

/** The keyboard listeners the hook registers, to fire them as the system would. */
function listenersOfKeyboard(): Map<string, (event: KeyboardEvent) => void> {
  const listeners = new Map<string, (event: KeyboardEvent) => void>();
  const register = Keyboard.addListener.bind(Keyboard);
  jest.spyOn(Keyboard, 'addListener').mockImplementation((event, listener) => {
    listeners.set(event, listener);
    return register(event, listener);
  });
  return listeners;
}

/** Fires the listener the hook registered for `name`; a missing one is a failure, not a silent no-op. */
function emit(listeners: ReadonlyMap<string, (event: KeyboardEvent) => void>, name: string, event: KeyboardEvent): void {
  const listener = listeners.get(name);
  if (!listener) throw new Error(`no listener registered for ${name}`);
  listener(event);
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useFooterPaddingBottom on the tab bar', () => {
  it('leaves the space above the buttons instead of the home indicator, which the tab bar clears', async () => {
    const { result } = await renderHook(useFooterPadding, { wrapper: onTabBar });

    expect(result.current).toBe(TOP_PT);
  });

  it('keeps the gap above the keyboard while it covers the window', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(keyboardEvent(259).endCoordinates);

    const { result } = await renderHook(useFooterPadding, { wrapper: onTabBar });

    expect(result.current).toBe(KEYBOARD_CLEARANCE_PT);
  });
});

describe.each([
  ['ios', 'keyboardWillShow', 'keyboardWillHide'],
  ['android', 'keyboardDidShow', 'keyboardDidHide'],
] as const)('useFooterPaddingBottom on %s', (os, show, hide) => {
  it('clears the home indicator, and keeps the gap above the keyboard while it covers the window', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const listeners = listenersOfKeyboard();
    const { result } = await renderHook(useFooterPadding, { wrapper });
    expect(result.current).toBe(HOME_INDICATOR_PT + OWN_PT);

    await act(() => emit(listeners, show, keyboardEvent(259)));
    expect(result.current).toBe(KEYBOARD_CLEARANCE_PT);

    await act(() => emit(listeners, hide, keyboardEvent(0)));
    expect(result.current).toBe(HOME_INDICATOR_PT + OWN_PT);
  });

  it('follows the keyboard again after it was hidden', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const listeners = listenersOfKeyboard();
    const { result } = await renderHook(useFooterPadding, { wrapper });

    await act(() => emit(listeners, show, keyboardEvent(259)));
    await act(() => emit(listeners, hide, keyboardEvent(0)));
    await act(() => emit(listeners, show, keyboardEvent(259)));

    expect(result.current).toBe(KEYBOARD_CLEARANCE_PT);
  });

  it('eases the change over the length of the keyboard animation the system announces', async () => {
    jest.replaceProperty(Platform, 'OS', os);
    const listeners = listenersOfKeyboard();
    const { result } = await renderHook(useFooterTransition, { wrapper });

    await act(() => emit(listeners, show, keyboardEvent(259, undefined, 400)));
    expect(result.current).toBe(400);

    await act(() => emit(listeners, hide, keyboardEvent(0, 740, 300)));
    expect(result.current).toBe(300);
  });
});
