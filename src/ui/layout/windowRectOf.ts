import type { Rect } from '@/lib/rect';
import type { Measurable } from './useRevealFocusedField';

/** Where `view` sits in the window, in points. */
export function windowRectOf(view: Measurable): Promise<Rect> {
  return new Promise((resolve) => {
    view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  });
}
