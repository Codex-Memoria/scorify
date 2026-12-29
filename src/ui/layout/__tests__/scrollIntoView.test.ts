import { describe, expect, it, jest } from '@jest/globals';
import { measurableAt } from '@/test/measuredViews';
import { scrollIntoView } from '@/ui/layout/scrollIntoView';
import type { RevealScroller } from '@/ui/layout/useRevealFocusedField';

/** A scroll view from 100 to 500 whose content starts at 40: scrolled up by 60. */
function scrollerWithContent(): RevealScroller & { readonly scrollTo: jest.Mock<RevealScroller['scrollTo']> } {
  const viewport = measurableAt({ x: 0, y: 100, width: 360, height: 400 });
  return {
    ...viewport,
    getInnerViewRef: () => measurableAt({ x: 0, y: 40, width: 360, height: 1200 }),
    scrollTo: jest.fn<RevealScroller['scrollTo']>(),
  };
}

describe('scrollIntoView', () => {
  it('scrolls a view hidden under the viewport into it and tells where it ends up', async () => {
    const scroller = scrollerWithContent();

    const rect = await scrollIntoView(scroller, measurableAt({ x: 20, y: 380, width: 100, height: 140 }), 0);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 80, animated: false });
    expect(rect).toEqual({ x: 20, y: 360, width: 100, height: 140 });
  });

  it('stops a view above the part of the viewport that a bar covers', async () => {
    const scroller = scrollerWithContent();

    const rect = await scrollIntoView(scroller, measurableAt({ x: 20, y: 380, width: 100, height: 100 }), 48);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 88, animated: false });
    expect(rect).toEqual({ x: 20, y: 352, width: 100, height: 100 });
  });

  it('leaves a view that shows where it is', async () => {
    const scroller = scrollerWithContent();

    const rect = await scrollIntoView(scroller, measurableAt({ x: 20, y: 200, width: 100, height: 50 }), 0);

    expect(scroller.scrollTo).not.toHaveBeenCalled();
    expect(rect).toEqual({ x: 20, y: 200, width: 100, height: 50 });
  });

  it('only measures the view while the scroll view is not there', async () => {
    const rect = await scrollIntoView(null, measurableAt({ x: 20, y: 700, width: 100, height: 50 }), 0);

    expect(rect).toEqual({ x: 20, y: 700, width: 100, height: 50 });
  });
});
