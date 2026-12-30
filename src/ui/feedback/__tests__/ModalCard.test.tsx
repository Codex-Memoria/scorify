import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { modalOf, showOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { layOutSheet, sheetOffsetOf, touchSheetHeader } from '@/test/sheetSwipe';
import { ModalCard } from '@/ui/feedback/ModalCard';
import { SheetDragZone } from '@/ui/layout/SheetDragZone';
import { SheetGrabber } from '@/ui/layout/SheetGrabber';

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
  it('leaves its panel and backdrop out of the focus order', async () => {
    await renderApp(
      <ModalCard placement="center" onDismiss={() => undefined}>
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
});

describe('ModalCard screen reader focus', () => {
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
