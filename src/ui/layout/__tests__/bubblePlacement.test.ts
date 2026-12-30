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

  it('sits on the bottom of the safe area when the more room is below', () => {
    const placement = placeBubble(space({ cutOut: { x: 16, y: 60, width: 328, height: 500 }, heightPt: 290 }), METRICS);

    expect(placement).toMatchObject({ side: 'below', topPt: SAFE_BOTTOM_PT - 290, maxHeightPt: SAFE_HEIGHT_PT });
  });
});
