import type { Rect } from '@/lib/rect';
import type { VerticalSpan } from './scrollYToReveal';

/** The extent of `rect` down the window. */
export function spanOf({ y, height }: Readonly<Rect>): VerticalSpan {
  return { topPt: y, bottomPt: y + height };
}
