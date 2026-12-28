/** A view's extent down the window, in points from the top of the window. */
export interface VerticalSpan {
  readonly topPt: number;
  readonly bottomPt: number;
}

/**
 * Where to scroll so the bottom of `block` meets the bottom of `viewport`, or so its top meets the viewport's top when the block is taller;
 * `undefined` when it already shows or its top is at or above the viewport's. Spans are in window points, so an applied scroll is part of them.
 * @param contentTopPt - where the scrolled content starts, in window points.
 */
export function scrollYToReveal(block: VerticalSpan, viewport: VerticalSpan, contentTopPt: number): number | undefined {
  const hiddenPt = block.bottomPt - viewport.bottomPt;
  const roomAbovePt = block.topPt - viewport.topPt;
  const moveDownPt = Math.min(hiddenPt, roomAbovePt);
  if (moveDownPt <= 0) return undefined;
  return viewport.topPt - contentTopPt + moveDownPt;
}
