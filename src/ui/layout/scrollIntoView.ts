import type { Rect } from '@/lib/rect';
import type { Measurable, RevealScroller } from './useRevealFocusedField';
import { scrollYToShow } from './scrollYToShow';
import { spanOf } from './spanOf';
import { windowRectOf } from './windowRectOf';

/** Scrolls a view of a scroll view's content into sight, and tells where it then sits in the window. */
export type ScrollIntoView = (view: Measurable) => Promise<Rect>;

/**
 * Brings `view` into sight in `list`; the rectangle it returns is where the view ends up, moved by the scroll it asked for rather than measured
 * again, as a measure taken right after a scroll command may read the old offset.
 * @param list - the scroll view holding the view; null (not mounted) leaves the view where it is.
 * @param coveredBottomPt - how much of the bottom of `list` the system's navigation bar lies over: a view under it does not show.
 */
export async function scrollIntoView(list: RevealScroller | null, view: Measurable, coveredBottomPt: number): Promise<Rect> {
  const content = list?.getInnerViewRef();
  const block = await windowRectOf(view);
  if (!list || !content) return block;
  const [viewport, contentRect] = await Promise.all([windowRectOf(list), windowRectOf(content)]);
  const { topPt, bottomPt } = spanOf(viewport);
  const scroll = scrollYToShow(spanOf(block), { topPt, bottomPt: bottomPt - coveredBottomPt }, contentRect.y);
  if (!scroll) return block;
  list.scrollTo({ y: scroll.y, animated: false });
  return { ...block, y: block.y - scroll.movePt };
}
