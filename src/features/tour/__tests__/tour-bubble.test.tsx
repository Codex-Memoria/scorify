import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { AccessibilityInfo } from 'react-native';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { styleOf } from '@/test/hostElements';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp } from '@/test/testApp';
import { startTour, titleOf, TourOverHome } from '@/test/tourOverHome';
import { withInsets } from '@/test/withInsets';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { classic } from '@/theme/themes';

const HOME = ['(tabs)'];
// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  resetApp();
  resetRouter();
  setSegments(HOME);
  focus.mockClear();
  measureViewsAt({ x: 20, y: 100, width: 100, height: 50 });
});

afterEach(() => {
  stopMeasuringViews();
  jest.restoreAllMocks();
});

/** Lays the bubble out at `heightPt`, as the phone does once it has drawn all its text. */
async function layOut(title: TestInstance, heightPt: number): Promise<TestInstance> {
  const frame = frameOf(title);
  await act(async () => fireEvent(frame, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 328, height: heightPt } } }));
  return frame;
}

describe('where the bubble sits', () => {
  /** The tour's first bubble, its target placed at `y` with the height of a button. */
  async function firstBubbleAt(y: number): Promise<TestInstance> {
    atTextSize(1);
    measureViewsAt({ x: 20, y, width: 100, height: 50 });
    await renderApp(<TourOverHome />);
    await startTour();
    return titleOf(fr.home.settings);
  }

  const { sm: cutOutPaddingPt, lg: gapPt } = classic.space;

  it('is hidden and free of any cap until its text is laid out, so the room under its target does not shorten the height it is placed by', async () => {
    const frame = frameOf(await firstBubbleAt(600));
    expect(styleOf(frame)).toMatchObject({ opacity: 0, maxHeight: undefined });

    await layOut(await titleOf(fr.home.settings), 300);

    expect(styleOf(frameOf(await titleOf(fr.home.settings)))).toMatchObject({ opacity: 1, maxHeight: expect.any(Number) });
  });

  it('goes below its target when all its text fits there', async () => {
    const title = await firstBubbleAt(100);

    const frame = await layOut(title, 300);

    expect(styleOf(frame).top).toBe(100 + 50 + cutOutPaddingPt + gapPt);
  });

  it('follows its target when the target is laid out again somewhere else', async () => {
    const title = await firstBubbleAt(100);
    await layOut(title, 300);
    measureViewsAt({ x: 20, y: 300, width: 100, height: 50 });

    const target = screen.getByTestId('home.settings', { includeHiddenElements: true });
    await act(async () => fireEvent(target, 'layout', { nativeEvent: { layout: { x: 20, y: 300, width: 100, height: 50 } } }));

    await waitFor(() => expect(styleOf(frameOf(title)).top).toBe(300 + 50 + cutOutPaddingPt + gapPt));
  });

  it('keeps clear of the status bar and the home indicator, each by its own height', async () => {
    atTextSize(1);
    measureViewsAt({ x: 20, y: 380, width: 100, height: 50 });
    const InsetsOfAPhone = withInsets({ top: 48, bottom: 34 }, { width: 360, height: 740 });
    await renderApp(
      <InsetsOfAPhone>
        <TourOverHome />
      </InsetsOfAPhone>
    );
    await startTour();

    const frame = await layOut(await titleOf(fr.home.settings), 900);

    const { top, maxHeight } = styleOf(frame) as { top: number; maxHeight: number };
    expect(top).toBeGreaterThanOrEqual(48 + gapPt);
    expect(top + maxHeight).toBeLessThanOrEqual(740 - 34 - gapPt);
  });

  it('dims the window around a target that reaches past its bottom edge, with no band of a negative size', async () => {
    atTextSize(1);
    // A tab just above the 740 of the window: the cut-out's padding takes it past the bottom edge, whatever the token.
    const tabHeightPt = 56;
    measureViewsAt({ x: 20, y: 740 - tabHeightPt - cutOutPaddingPt / 2, width: 100, height: tabHeightPt });
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    const bands = veilBandsOnScreen();

    expect(bands).toHaveLength(4);
    for (const { left, top, width, height } of bands) {
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(0);
      expect(left + width).toBeLessThanOrEqual(360);
      expect(top + height).toBeLessThanOrEqual(740);
    }
  });

  it('reads its target against the app’s own place in the window, which Expo Go draws 36 points off', async () => {
    atTextSize(1);
    measureViewsAt({ x: 20, y: 100, width: 100, height: 50 }, { layerOrigin: { x: 0, y: -36 } });
    await renderApp(<TourOverHome />);
    await startTour();

    const frame = await layOut(await titleOf(fr.home.settings), 300);

    expect(styleOf(frame).top).toBe(100 + 36 + 50 + cutOutPaddingPt + gapPt);
  });

  it('goes above a target low on the screen, the height of all its text above it and no less', async () => {
    const title = await firstBubbleAt(600);

    const frame = await layOut(title, 300);

    expect(styleOf(frame).top).toBe(600 - cutOutPaddingPt - gapPt - 300);
    expect(styleOf(frame).maxHeight).toBeGreaterThanOrEqual(300);
  });

  it('shows all its text over the target when it fits on neither side, inside the window', async () => {
    const title = await firstBubbleAt(380);

    const frame = await layOut(title, 400);

    const { top, maxHeight } = styleOf(frame) as { top: number; maxHeight: number };
    expect(maxHeight).toBeGreaterThanOrEqual(400);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top + 400).toBeLessThanOrEqual(740);
  });

  it('scrolls its text inside the window when it is taller than the window leaves', async () => {
    const title = await firstBubbleAt(380);

    const frame = await layOut(title, 900);

    const { top, maxHeight } = styleOf(frame) as { top: number; maxHeight: number };
    expect(maxHeight).toBeLessThan(900);
    expect(top + maxHeight).toBeLessThanOrEqual(740);
  });

  it('stays within the width of the window, its text and its next button on screen', async () => {
    atLargestText();
    await renderApp(<TourOverHome />);
    await startTour();

    const frame = await layOut(await titleOf(fr.home.settings), 400);

    const { left, width } = styleOf(frame) as { left: number; width: number };
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + width).toBeLessThanOrEqual(360);
    expect(screen.getByText(fr.tour.steps.settings)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.next })).toBeOnTheScreen();
  });
});

/** The four views that dim the window around the target, as the veil places them */
function veilBandsOnScreen(): { left: number; top: number; width: number; height: number }[] {
  return screen.container
    .queryAll((node) => styleOf(node).backgroundColor === classic.colors.scrim && typeof styleOf(node).width === 'number')
    .map((band) => styleOf(band) as { left: number; top: number; width: number; height: number });
}

/** The absolutely placed view around the bubble's title that takes the layout event: the bubble itself. */
function frameOf(title: TestInstance): TestInstance {
  for (let node = title.parent; node; node = node.parent) {
    if (styleOf(node).position === 'absolute' && typeof node.props.onLayout === 'function') return node;
  }
  throw new Error('the title is in no bubble');
}

describe('the screen reader focus on the bubble', () => {
  it('waits for the bubble to be laid out, as it is transparent until then', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    const title = await titleOf(fr.home.settings);
    expect(focus).not.toHaveBeenCalled();

    await layOut(title, 300);

    expect(focus.mock.calls).toEqual([[expect.objectContaining({ props: expect.objectContaining({ children: fr.home.settings }) }), 'focus']]);
  });

  it('moves to the title of each bubble', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await layOut(await titleOf(fr.home.settings), 300);
    await userEvent.press(screen.getByRole('button', { name: fr.tour.next }));

    await layOut(await titleOf(fr.home.fromGame), 300);

    expect(focus.mock.calls.map(([element]) => element)).toMatchObject([
      { props: { children: fr.home.settings } },
      { props: { children: fr.home.fromGame } },
    ]);
  });
});

describe('what keeps the bubble and its target in sight on a theme with a dark page', () => {
  it('outlines the cut-out in the theme’s outline colour, since a veil is no darker than a black page', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    const ring = screen.getByTestId('tour-cutout-ring', { includeHiddenElements: true });

    expect(styleOf(ring)).toMatchObject({
      position: 'absolute',
      left: 12,
      top: 92,
      width: 116,
      height: 66,
      borderWidth: classic.border.regular,
      borderColor: classic.colors.outline,
    });
    expect(ring.props.pointerEvents).toBe('none');
  });

  it('gives the arrow the shadow of the bubble, which is the bubble’s outline on a theme that outlines its cards', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    const arrow = screen.getByTestId('bubble-arrow', { includeHiddenElements: true });

    expect(styleOf(arrow)).toMatchObject({ boxShadow: classic.shadow.raised });
  });
});

describe('the bubble at the largest text size', () => {
  it('stops its buttons at the scale of a boxed control, which carry the player’s name and leave the text its room', async () => {
    atLargestText();
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    expect(screen.getByText(fr.tour.next).props.maxFontSizeMultiplier).toBe(BOXED_TEXT_SCALE);
  });
});
