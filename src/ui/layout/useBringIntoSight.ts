import { useRef } from 'react';
import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { useScrollIntoView } from './ScrollIntoViewProvider';

/** What a view that brings itself into sight wires: its handle, and the call to make once it is laid out. */
export interface BringIntoSight {
  readonly viewRef: RefObject<HostInstance | null>;
  readonly bringIntoSight: () => void;
}

/** Lets a view that appears in a scroll view's content be scrolled into sight; does nothing outside a scroll view that offers it. */
export function useBringIntoSight(): BringIntoSight {
  const scrollIntoView = useScrollIntoView();
  const viewRef = useRef<HostInstance>(null);
  return {
    viewRef,
    // A frame after the layout: Android clamps a scroll to the content's height, which grows only then.
    bringIntoSight: () =>
      void requestAnimationFrame(() => {
        if (viewRef.current) void scrollIntoView?.(viewRef.current);
      }),
  };
}
