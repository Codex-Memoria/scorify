import { jest } from '@jest/globals';
import { fireEvent } from '@testing-library/react-native';
import type { RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { ScrollView } from 'react-native';
import type { HostElement } from './hostElements';
import { measurableAt } from './measuredViews';
import { required } from './required';

type MeasureInWindow = ScrollViewInstance['measureInWindow'];

/** A window rectangle as `measureInWindow` calls back with it: x, y, width, height. */
export type WindowRect = Parameters<Parameters<MeasureInWindow>[0]>;

/** Where the scroll view and one other view sit in the window. */
export interface Rects {
  readonly viewport: WindowRect;
  readonly block: WindowRect;
}

/**
 * The page's scroll view, given the window rects that the jest mocks of the native views never report: `viewport` for the scroll view, `block`
 * for any other view measured. Its content starts at y 40 in the window; its `scrollTo` spy is cleared.
 */
export function measuredScroller(handle: RefObject<ScrollViewInstance | null>, { viewport, block }: Readonly<Rects>): ScrollViewInstance {
  const scroller = required(handle.current, 'the page scrolls');
  jest.mocked(scroller.scrollTo).mockClear();
  // The mocked native views share one `measureInWindow`: the scroll view is told apart by `this`.
  jest.mocked<MeasureInWindow>(scroller.measureInWindow).mockImplementation(function (this: unknown, callback) {
    callback(...(this === scroller ? viewport : block));
  });
  const content = measurableAt({ x: 0, y: 40, width: 360, height: 1200 });
  return Object.assign(scroller, { getInnerViewRef: () => content });
}

/**
 * Measures the scroll view of a screen that hands out no ref, before it renders, as `measuredScroller` does with one.
 * @returns where the screen is sent; `stopMeasuringPage` takes the rects back after the test.
 */
export function measurePageAt({ viewport, block }: Readonly<Rects>): jest.Mocked<ScrollViewInstance['scrollTo']> {
  const { measureInWindow, getInnerViewRef, scrollTo } = ScrollView.prototype;
  jest.mocked<MeasureInWindow>(measureInWindow).mockImplementation(function (this: unknown, callback) {
    callback(...(this instanceof ScrollView ? viewport : block));
  });
  jest.mocked<() => unknown>(getInnerViewRef).mockReturnValue(measurableAt({ x: 0, y: 40, width: 360, height: 1200 }));
  return jest.mocked(scrollTo);
}

/** Takes back what `measurePageAt` gave the mocked views, which share their methods across tests. */
export function stopMeasuringPage(): void {
  const { measureInWindow, getInnerViewRef, scrollTo } = ScrollView.prototype;
  for (const method of [measureInWindow, getInnerViewRef, scrollTo]) jest.mocked(method).mockReset();
}

/** Lays out the nearest block around `element` that follows its layout: a layout event does not bubble up to it. */
export function layOutAround(element: HostElement): Promise<void> {
  let block: HostElement | null = element;
  while (block && !block.props.onLayout) block = block.parent;

  return fireEvent(required(block, 'a block around the element follows its layout'), 'layout');
}
