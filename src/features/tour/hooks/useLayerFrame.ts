import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import type { Rect } from '@/lib/rect';
import { windowRectOf } from '@/ui/layout/windowRectOf';

/** The tour layer's view to attach `ref` to, `measure` to call once it is laid out, and its own rectangle in the window. */
export interface MeasuredLayer {
  readonly ref: RefObject<HostInstance | null>;
  /** Reads the layer's rectangle again, into `frame`. */
  readonly measure: () => void;
  /** Undefined until measured. */
  readonly frame: Rect | undefined;
}

/**
 * Measures the layer the way its targets are measured, so their window rectangles are read against it: the app's
 * root view need not start at the window's origin (Expo Go on Android draws it 36 dp off).
 */
export function useLayerFrame(): MeasuredLayer {
  const ref = useRef<HostInstance>(null);
  const [frame, setFrame] = useState<Rect | undefined>(undefined);
  const measure = (): void => {
    const view = ref.current;
    if (view) void windowRectOf(view).then(setFrame);
  };
  // On mount as well as on each layout: `onLayout` may fire before `ref` is attached, and `measure` then reads no view.
  useEffect(measure, []);
  return { ref, measure, frame };
}
