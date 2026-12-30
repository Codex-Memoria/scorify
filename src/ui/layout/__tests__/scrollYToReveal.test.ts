import { describe, expect, it } from '@jest/globals';
import { scrollYToReveal } from '@/ui/layout/scrollYToReveal';

/** A viewport from 100 to 500, its content scrolled up by 60 so that it starts at 40. */
const viewport = { topPt: 100, bottomPt: 500 };
const CONTENT_TOP_PT = 40;

describe('scrollYToReveal', () => {
  it('keeps a block that starts at the top of the viewport where it is', () => {
    const tall = { topPt: 100, bottomPt: 700 };

    expect(scrollYToReveal(tall, viewport, CONTENT_TOP_PT)).toBeUndefined();
  });
});
