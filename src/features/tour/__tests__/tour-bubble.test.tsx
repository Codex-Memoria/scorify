import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { AccessibilityInfo } from 'react-native';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { styleOf } from '@/test/hostElements';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp } from '@/test/testApp';
import { startTour, titleOf, TourOverHome } from '@/test/tourOverHome';
import { withInsets } from '@/test/withInsets';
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
});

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
});
