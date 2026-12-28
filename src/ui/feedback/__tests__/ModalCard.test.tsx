import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { modalOf, showOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { layOutSheet, sheetOffsetOf, swipeSheetDown, touchSheetHeader } from '@/test/sheetSwipe';
import { classic } from '@/theme/themes';
import { ModalCard } from '@/ui/feedback/ModalCard';
import { SheetDragZone } from '@/ui/layout/SheetDragZone';
import { SheetGrabber } from '@/ui/layout/SheetGrabber';
import { SheetHeader } from '@/ui/layout/SheetHeader';

// The phone's reduce-motion setting, as Reanimated reads it.
let mockReducedMotion = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual<object>('react-native-reanimated'),
  useReducedMotion: () => mockReducedMotion,
}));

const metrics = { frame: { x: 0, y: 0, width: 360, height: 740 }, insets: { top: 0, bottom: 34, left: 0, right: 0 } };

// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  focus.mockClear();
});

afterEach(() => {
  mockReducedMotion = false;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

/** One frame at 60 Hz, the step Reanimated's Jest build applies a style update at. */
const FRAME_MS = 16;

/** Long enough for the spring that brings a released sheet back to rest to settle. */
const SPRING_SETTLED_MS = 2000;

/** A bottom sheet whose handle is its header zone, over content a swipe must not move on its own. */
function sheet(onDismiss: () => void): React.JSX.Element {
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <ModalCard placement="bottom" onDismiss={onDismiss}>
        <SheetDragZone>
          <SheetGrabber />
        </SheetDragZone>
        <Text>Contenu</Text>
      </ModalCard>
    </SafeAreaProvider>
  );
}

/** How far the sheet is from its place, up or down, as drawn now. */
const offsetOf = (): number => sheetOffsetOf(modalOf(screen.getByText('Contenu')));

async function openSheet(onDismiss: () => void): Promise<void> {
  await renderApp(sheet(onDismiss));
  await layOutSheet(modalOf(screen.getByText('Contenu')));
}

describe('ModalCard', () => {
  it('keeps the home indicator clear under a bottom sheet', async () => {
    await renderApp(
      <SafeAreaProvider initialMetrics={metrics}>
        <ModalCard placement="bottom" onDismiss={() => undefined}>
          <Text>Contenu</Text>
        </ModalCard>
      </SafeAreaProvider>
    );

    expect(modalOf(screen.getByText('Contenu'))).toHaveStyle({ paddingBottom: classic.space.xl + 34 });
  });

  it('leaves its panel and backdrop out of the focus order', async () => {
    await renderApp(
      <ModalCard placement="center" onDismiss={() => undefined}>
        <Text>Contenu</Text>
      </ModalCard>
    );

    const panel = modalOf(screen.getByText('Contenu'));
    expect([panel.props.focusable, panel.parent?.props.focusable]).toEqual([false, false]);
  });

  // A Pressable is focusable unless told otherwise, which on Android outweighs its `accessible={false}`: TalkBack
  // then stops on the panel as one element, and opens on it rather than on the title.
  it.each(['bottom', 'center'] as const)('leaves neither its %s panel nor its backdrop as a stop for the screen reader', async (placement) => {
    await renderApp(
      <ModalCard placement={placement} onDismiss={() => undefined}>
        <Text>Contenu</Text>
      </ModalCard>
    );

    const panel = modalOf(screen.getByText('Contenu'));
    expect([panel.props.focusable, panel.parent?.props.focusable]).toEqual([false, false]);
  });
});

describe('ModalCard swipe', () => {
  it('follows a finger going down, whatever its speed', async () => {
    await openSheet(() => undefined);
    const finger = touchSheetHeader();

    await finger.to(30);
    expect(offsetOf()).toBe(30);
    await finger.to(80);
    expect(offsetOf()).toBe(80);
    await finger.release(0);
  });

  it('does not follow a finger going up: it would show the screen under the sheet', async () => {
    await openSheet(() => undefined);
    const finger = touchSheetHeader();

    await finger.to(-20);
    expect(offsetOf()).toBe(0);
    await finger.to(-900);
    expect(offsetOf()).toBe(0);
    await finger.release(-900);
  });

  it('closes on a short flick, as a fast finger means to throw the sheet away', async () => {
    const onDismiss = jest.fn();
    await openSheet(onDismiss);

    await swipeSheetDown(40, 1800);

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('closes once released past a quarter of its height, on release itself and with no animation to wait for', async () => {
    const onDismiss = jest.fn();
    await openSheet(onDismiss);
    const finger = touchSheetHeader();

    await finger.to(150);
    expect(onDismiss).not.toHaveBeenCalled();
    await finger.release(150);

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('stays open when released after a short swipe', async () => {
    const onDismiss = jest.fn();
    await openSheet(onDismiss);

    await swipeSheetDown(60, 200);

    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('springs back to its place once released short of the threshold', async () => {
    jest.useFakeTimers();
    await openSheet(() => undefined);

    const finger = touchSheetHeader();
    await finger.to(60);
    await act(async () => {
      jest.advanceTimersByTime(FRAME_MS);
    });
    expect(offsetOf()).toBe(60);
    await finger.release(60, 200);
    await act(async () => {
      jest.advanceTimersByTime(SPRING_SETTLED_MS);
    });

    expect(offsetOf()).toBe(0);
  });

  it('is back in place within one frame when the phone asks for reduced motion, where a spring takes longer', async () => {
    jest.useFakeTimers();
    mockReducedMotion = true;
    await openSheet(() => undefined);
    const finger = touchSheetHeader();
    await finger.to(60);
    await act(async () => {
      jest.advanceTimersByTime(FRAME_MS);
    });
    expect(offsetOf()).toBe(60);

    await finger.release(60, 200);
    await act(async () => {
      jest.advanceTimersByTime(FRAME_MS);
    });

    expect(offsetOf()).toBe(0);
  });

  it('stays open when the system takes the touch over, however far it had gone', async () => {
    const onDismiss = jest.fn();
    await openSheet(onDismiss);
    const finger = touchSheetHeader();
    await finger.to(150);

    await finger.cancel(150);

    expect(onDismiss).not.toHaveBeenCalled();
  });
});

describe('ModalCard screen reader focus', () => {
  it('asks the screen reader to land on the title of the sheet once it is shown, not before, and not again when it redraws', async () => {
    const { rerender } = await renderApp(
      <ModalCard placement="bottom" onDismiss={() => undefined}>
        <SheetHeader title="Filtres" action="Fermer" onAction={() => undefined} />
      </ModalCard>
    );
    expect(focus).not.toHaveBeenCalled();

    await act(async () => showOf(screen.getByText('Filtres'))());
    await rerender(
      <ModalCard placement="bottom" onDismiss={() => undefined}>
        <SheetHeader title="Filtres" action="Fermer" onAction={() => undefined} />
      </ModalCard>
    );

    expect(focus).toHaveBeenCalledTimes(1);
    const [target, event] = focus.mock.calls[0] ?? [];
    expect(event).toBe('focus');
    expect(target).toHaveProperty('props.children', 'Filtres');
  });

  it('has nowhere to send it for a card with no title, and does not try', async () => {
    await renderApp(
      <ModalCard placement="bottom" onDismiss={() => undefined}>
        <Text>Contenu</Text>
      </ModalCard>
    );

    await act(async () => showOf(screen.getByText('Contenu'))());

    expect(focus).not.toHaveBeenCalled();
  });
});
