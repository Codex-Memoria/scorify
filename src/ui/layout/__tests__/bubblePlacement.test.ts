import { describe, expect, it } from '@jest/globals';
import type { BubbleMetrics, BubbleSpace } from '@/ui/layout/bubblePlacement';
import { placeBubble } from '@/ui/layout/bubblePlacement';

const METRICS: BubbleMetrics = { marginPt: 16, gapPt: 16, maxWidthPt: 340, arrowInsetPt: 32 };

/** The safe area of `space`'s window, inside its insets and margins. */
const SAFE_TOP_PT = 24 + 16;
const SAFE_BOTTOM_PT = 740 - 16 - 16;
const SAFE_HEIGHT_PT = SAFE_BOTTOM_PT - SAFE_TOP_PT;

/** A 360 by 740 window with a 24 pt status bar and a 16 pt bottom inset, around a 100 by 50 cut-out. */
function space(overrides: Partial<BubbleSpace> & Pick<BubbleSpace, 'cutOut'>): BubbleSpace {
  return { layerSize: { width: 360, height: 740 }, insetsPt: { top: 24, bottom: 16 }, heightPt: 200, ...overrides };
}

describe('placeBubble', () => {
  it('goes below the target when it fits there, its arrow on the target', () => {
    const placement = placeBubble(space({ cutOut: { x: 130, y: 100, width: 100, height: 50 } }), METRICS);

    expect(placement).toMatchObject({ side: 'below', topPt: 166, leftPt: 10 + 6, widthPt: 328, arrowLeftPt: 164 });
  });

  it('goes above the target when there is no room below', () => {
    const placement = placeBubble(space({ cutOut: { x: 130, y: 600, width: 100, height: 50 } }), METRICS);

    expect(placement).toMatchObject({ side: 'above', topPt: 600 - 16 - 200 });
  });

  it('keeps clear of the window edges and points its arrow at the target past its reach', () => {
    const placement = placeBubble(space({ cutOut: { x: 300, y: 100, width: 50, height: 50 } }), METRICS);

    expect(placement.leftPt + placement.widthPt).toBeLessThanOrEqual(360 - 16);
    expect(placement.arrowLeftPt).toBe(placement.widthPt - 32);
  });

  it('keeps the arrow off the bubble corner for a target at the window edge', () => {
    const placement = placeBubble(space({ cutOut: { x: 0, y: 100, width: 40, height: 50 } }), METRICS);

    expect(placement).toMatchObject({ leftPt: 16, arrowLeftPt: 32 });
  });

  it('shows all its text over the near edge of a target too tall to leave it room on either side', () => {
    // A score sheet from 250 to 690: 194 pt above it, 2 below, for a 290 pt bubble.
    const placement = placeBubble(space({ cutOut: { x: 16, y: 250, width: 328, height: 440 }, heightPt: 290 }), METRICS);

    expect(placement).toMatchObject({ side: 'above', topPt: SAFE_TOP_PT, maxHeightPt: SAFE_HEIGHT_PT });
    expect(placement.topPt + 290).toBeGreaterThan(250);
  });

  it('sits on the bottom of the safe area when the more room is below', () => {
    const placement = placeBubble(space({ cutOut: { x: 16, y: 60, width: 328, height: 500 }, heightPt: 290 }), METRICS);

    expect(placement).toMatchObject({ side: 'below', topPt: SAFE_BOTTOM_PT - 290, maxHeightPt: SAFE_HEIGHT_PT });
  });

  it('is capped at the safe area, its text scrolling, when it is taller than the whole of it', () => {
    const placement = placeBubble(space({ cutOut: { x: 16, y: 250, width: 328, height: 440 }, heightPt: 900 }), METRICS);

    expect(placement).toMatchObject({ topPt: SAFE_TOP_PT, maxHeightPt: SAFE_HEIGHT_PT });
  });

  it('stays put once its frame reports the height it was given', () => {
    const cutOut = { x: 16, y: 250, width: 328, height: 440 };
    const first = placeBubble(space({ cutOut, heightPt: 900 }), METRICS);

    expect(placeBubble(space({ cutOut, heightPt: first.maxHeightPt }), METRICS)).toEqual(first);
  });

  it('is as wide as the window leaves room for', () => {
    const placement = placeBubble(space({ cutOut: { x: 100, y: 100, width: 50, height: 50 }, layerSize: { width: 320, height: 700 } }), METRICS);

    expect(placement).toMatchObject({ leftPt: 16, widthPt: 288 });
  });

  it('is capped at its largest width on a wide window', () => {
    const placement = placeBubble(space({ cutOut: { x: 400, y: 100, width: 50, height: 50 }, layerSize: { width: 800, height: 700 } }), METRICS);

    expect(placement.widthPt).toBe(340);
  });

  it('has no height to cap before it is measured, and goes below', () => {
    const placement = placeBubble(space({ cutOut: { x: 130, y: 100, width: 100, height: 50 }, heightPt: 0 }), METRICS);

    expect(placement.side).toBe('below');
  });
});
