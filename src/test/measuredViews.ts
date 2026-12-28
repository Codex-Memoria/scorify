import { jest } from '@jest/globals';
import { View } from 'react-native';
import type { Rect } from '@/lib/rect';
import type { Measurable } from '@/ui/layout/useRevealFocusedField';

/** A view that reports `rect` to whoever measures it, with no native view behind it. */
export function measurableAt({ x, y, width, height }: Readonly<Rect>): Measurable {
  return { measureInWindow: (callback) => callback(x, y, width, height) };
}

/** Takes the rectangle back: the native views of the jest preset share their mocked methods across tests, so a test that measured calls it after. */
export function stopMeasuringViews(): void {
  jest.mocked(View.prototype.measureInWindow).mockReset();
}
