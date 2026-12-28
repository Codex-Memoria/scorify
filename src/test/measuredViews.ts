import { jest } from '@jest/globals';
import { Dimensions, View } from 'react-native';
import type { Rect } from '@/lib/rect';
import type { Measurable } from '@/ui/layout/useRevealFocusedField';

type MeasureCallback = (x: number, y: number, width: number, height: number) => void;

/** A mocked native view as `measureInWindow` sees it: the tour's layer is the one view with `accessibilityViewIsModal` it measures. */
interface MeasuredView {
  readonly props?: { readonly accessibilityViewIsModal?: boolean };
}

/** How the targets measure: where they are, and how many first measures come back empty. */
export interface MeasureOptions {
  /** The top-left corner the app's root view, and so the tour's layer, has in the window; the origin by default. */
  readonly layerOrigin?: Readonly<Pick<Rect, 'x' | 'y'>>;
  /** Measures that return an empty rectangle before `rect`, as Android gives for a screen not drawn again. */
  readonly emptyMeasures?: number;
}

/**
 * Gives every mocked native view the window rectangle `rect`, which they never report: the guided tour measures its
 * targets. The tour's layer gets the window's size at `options.layerOrigin`.
 */
export function measureViewsAt(rect: Readonly<Rect>, { layerOrigin = { x: 0, y: 0 }, emptyMeasures = 0 }: Readonly<MeasureOptions> = {}): void {
  let emptyLeft = emptyMeasures;
  jest.mocked(View.prototype.measureInWindow).mockImplementation(function (this: MeasuredView, callback: MeasureCallback) {
    if (this.props?.accessibilityViewIsModal) {
      const { width, height } = Dimensions.get('window');
      callback(layerOrigin.x, layerOrigin.y, width, height);
    } else if (emptyLeft > 0) {
      emptyLeft -= 1;
      callback(0, 0, 0, 0);
    } else {
      callback(rect.x, rect.y, rect.width, rect.height);
    }
  });
}

/** A view that reports `rect` to whoever measures it, with no native view behind it. */
export function measurableAt({ x, y, width, height }: Readonly<Rect>): Measurable {
  return { measureInWindow: (callback) => callback(x, y, width, height) };
}

/** Takes the rectangle back: the native views of the jest preset share their mocked methods across tests, so a test that measured calls it after. */
export function stopMeasuringViews(): void {
  jest.mocked(View.prototype.measureInWindow).mockReset();
}
