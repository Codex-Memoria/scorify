import { describe, expect, it } from '@jest/globals';
import { scrollYToShow } from '@/ui/layout/scrollYToShow';

/** A viewport from 100 to 500, its content scrolled up by 60 so that it starts at 40: the scroll offset is 60. */
const viewport = { topPt: 100, bottomPt: 500 };
const CONTENT_TOP_PT = 40;

describe('scrollYToShow', () => {
  it('scrolls back up by what hides above the viewport', () => {
    const above = { topPt: 70, bottomPt: 150 };

    expect(scrollYToShow(above, viewport, CONTENT_TOP_PT)).toEqual({ y: 30, movePt: -30 });
  });
});
