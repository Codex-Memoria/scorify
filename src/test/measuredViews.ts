import type { Rect } from '@/lib/rect';
import type { Measurable } from '@/ui/layout/useRevealFocusedField';

/** A view that reports `rect` to whoever measures it, with no native view behind it. */
export function measurableAt({ x, y, width, height }: Readonly<Rect>): Measurable {
  return { measureInWindow: (callback) => callback(x, y, width, height) };
}
