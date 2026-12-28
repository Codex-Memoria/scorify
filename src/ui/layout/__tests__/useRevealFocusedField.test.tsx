import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { DeviceEventEmitter } from 'react-native';
import type { Measurable, RevealScroller } from '@/ui/layout/useRevealFocusedField';
import { useRevealFocusedField } from '@/ui/layout/useRevealFocusedField';

const keyboardFrame = { height: 259, screenY: 481, screenX: 0, width: 360 };
const keyboardEvent = { duration: 250, easing: 'keyboard', startCoordinates: keyboardFrame, endCoordinates: keyboardFrame };

/** A view at `topPt` that is `heightPt` high, which may move as the page lays out again. */
function aView(topPt: number, heightPt: number): Measurable & { topPt: number } {
  const view = {
    topPt,
    measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => callback(0, view.topPt, 360, heightPt),
  };
  return view;
}

/** A scroll view from 100 to 500 pt, its content scrolled up by 60 pt, with a spy on where it is sent. */
function aScroller(): RevealScroller & { scrollTo: jest.Mock<RevealScroller['scrollTo']> } {
  const content = aView(40, 1200);
  return { ...aView(100, 400), getInnerViewRef: () => content, scrollTo: jest.fn() };
}

const raiseKeyboard = (): Promise<void> => act(async () => void DeviceEventEmitter.emit('keyboardDidShow', keyboardEvent));
const dropKeyboard = (): Promise<void> => act(async () => void DeviceEventEmitter.emit('keyboardDidHide', keyboardEvent));
const settled = (): Promise<void> => act(async () => undefined);

afterEach(dropKeyboard);

describe('useRevealFocusedField', () => {
  it('scrolls the focused block above the footer once the keyboard is up', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    const block = aView(380, 140);

    await act(async () => result.current.tracker.focus(block));
    expect(scroller.scrollTo).not.toHaveBeenCalled();
    await raiseKeyboard();

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 80, animated: true });
  });

  it('reveals the block again when the page resizes for the keyboard after it showed', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    const block = aView(380, 100);
    await act(async () => result.current.tracker.focus(block));
    await raiseKeyboard();
    expect(scroller.scrollTo).not.toHaveBeenCalled();

    const shrunk = aView(100, 300);
    scroller.measureInWindow = shrunk.measureInWindow;
    await act(async () => result.current.onViewportLayout());

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 140, animated: true });
  });

  it('reveals a block focused while the keyboard is already up', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    await raiseKeyboard();

    await act(async () => result.current.tracker.focus(aView(380, 140)));

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 80, animated: true });
  });

  it('leaves a block that already shows where it is', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    await act(async () => result.current.tracker.focus(aView(380, 120)));

    await raiseKeyboard();
    await act(async () => result.current.onViewportLayout());

    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing while the keyboard is down', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    await act(async () => result.current.tracker.focus(aView(380, 140)));

    await act(async () => result.current.onViewportLayout());

    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });

  it('stops following a block once it is blurred', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    const block = aView(380, 140);
    await act(async () => result.current.tracker.focus(block));
    await act(async () => result.current.tracker.blur(block));

    await raiseKeyboard();
    await settled();

    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });

  it('keeps following a block when another one is blurred', async () => {
    const scroller = aScroller();
    const { result } = await renderHook(() => useRevealFocusedField({ current: scroller }));
    const [typed, left] = [aView(380, 140), aView(150, 60)];
    await act(async () => result.current.tracker.focus(left));
    await act(async () => result.current.tracker.focus(typed));
    await act(async () => result.current.tracker.blur(left));

    await raiseKeyboard();

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 80, animated: true });
  });
});
