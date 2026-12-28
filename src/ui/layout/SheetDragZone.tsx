import React from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSheetSwipeGesture } from './SheetSwipeProvider';

/** The handle and the title: the part of a sheet that swipes it away. */
export interface SheetDragZoneProps {
  readonly children: React.ReactElement;
}

/**
 * Carries the sheet's swipe, so only this zone moves it and the content under it keeps its vertical scroll; outside a swipeable window it is
 * just its child. The detector adds no view of its own.
 */
export function SheetDragZone({ children }: Readonly<SheetDragZoneProps>): React.JSX.Element {
  const swipe = useSheetSwipeGesture();
  return swipe ? <GestureDetector gesture={swipe}>{children}</GestureDetector> : children;
}
