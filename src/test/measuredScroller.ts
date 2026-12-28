import { jest } from '@jest/globals';
import type { RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';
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
