import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

/** A laid-out view's size in points. */
export interface LayoutSize {
  readonly widthPt: number;
  readonly heightPt: number;
}

/** The size of the view `onLayout` is attached to, 0 × 0 until its first layout. */
export function useLayoutSize(): readonly [LayoutSize, (event: LayoutChangeEvent) => void] {
  const [size, setSize] = useState<LayoutSize>({ widthPt: 0, heightPt: 0 });
  const onLayout = (event: LayoutChangeEvent): void => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ widthPt: width, heightPt: height });
  };
  return [size, onLayout];
}
