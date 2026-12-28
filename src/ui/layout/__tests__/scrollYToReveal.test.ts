import { describe, expect, it } from '@jest/globals';
import { scrollYToReveal } from '@/ui/layout/scrollYToReveal';

/** A viewport from 100 to 500, its content scrolled up by 60 so that it starts at 40. */
const viewport = { topPt: 100, bottomPt: 500 };
const CONTENT_TOP_PT = 40;

describe('scrollYToReveal', () => {
  it('scrolls on from where the content is by what hides under the footer', () => {
    const counter = { topPt: 380, bottomPt: 520 };

    expect(scrollYToReveal(counter, viewport, CONTENT_TOP_PT)).toBe(80);
  });

  it('does nothing when the block already shows', () => {
    const shown = { topPt: 380, bottomPt: 500 };

    expect(scrollYToReveal(shown, viewport, CONTENT_TOP_PT)).toBeUndefined();
  });

  it('does nothing for a block above the viewport', () => {
    const above = { topPt: 20, bottomPt: 90 };

    expect(scrollYToReveal(above, viewport, CONTENT_TOP_PT)).toBeUndefined();
  });

  it('stops where the top of a block taller than the viewport meets the top of the viewport', () => {
    const tall = { topPt: 160, bottomPt: 700 };

    expect(scrollYToReveal(tall, viewport, CONTENT_TOP_PT)).toBe(120);
  });

  it('keeps a block that starts at the top of the viewport where it is', () => {
    const tall = { topPt: 100, bottomPt: 700 };

    expect(scrollYToReveal(tall, viewport, CONTENT_TOP_PT)).toBeUndefined();
  });
});
