import type { VerticalSpan } from './scrollYToReveal';
import { scrollYToReveal } from './scrollYToReveal';

/** A scroll to apply and how far it moves the content, in points. */
export interface ScrollToShow {
  /** The offset to scroll to. */
  readonly y: number;
  /** How far the content moves up for it: positive down the content, negative back up. */
  readonly movePt: number;
}

/**
 * The scroll that brings `block` into `viewport`: down by what hides below it, up by what hides above it, never
 * past the content's start; `undefined` when it already shows. Spans are in window points, as for `scrollYToReveal`.
 */
export function scrollYToShow(block: VerticalSpan, viewport: VerticalSpan, contentTopPt: number): ScrollToShow | undefined {
  const offsetPt = viewport.topPt - contentTopPt;
  const down = scrollYToReveal(block, viewport, contentTopPt);
  const y = down ?? (block.topPt < viewport.topPt ? Math.max(0, offsetPt + block.topPt - viewport.topPt) : undefined);
  return y === undefined ? undefined : { y, movePt: y - offsetPt };
}
