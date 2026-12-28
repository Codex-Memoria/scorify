import React from 'react';
import { StyleSheet, View } from 'react-native';
import { decorative } from '@/ui/decorative';
import type { LayoutSize } from './useLayoutSize';
import { useLayoutSize } from './useLayoutSize';

/** The scene to draw once the layer has a size. */
export interface SceneLayerProps {
  readonly children: (size: LayoutSize) => React.ReactNode;
}

/** A layer over the whole parent, out of reach of touch and of screen readers, that draws its scene at the parent's measured size. */
export function SceneLayer({ children }: Readonly<SceneLayerProps>): React.JSX.Element {
  const [size, onLayout] = useLayoutSize();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout} {...decorative}>
      {size.widthPt > 0 ? children(size) : null}
    </View>
  );
}
