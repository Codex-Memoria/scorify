import React, { createContext, useContext } from 'react';
import type { PanGesture } from 'react-native-gesture-handler';

interface SheetSwipeProviderProps {
  /** Null for a card that nothing swipes away. */
  readonly gesture: PanGesture | null;
  readonly children: React.ReactNode;
}

const SheetSwipeContext = createContext<PanGesture | null>(null);

/** Tells a sheet's header zone which pan, if any, moves the window around it. */
export function SheetSwipeProvider({ gesture, children }: Readonly<SheetSwipeProviderProps>): React.JSX.Element {
  return <SheetSwipeContext.Provider value={gesture}>{children}</SheetSwipeContext.Provider>;
}

/** The pan that swipes the sheet away, or null outside a window that allows it. */
export function useSheetSwipeGesture(): PanGesture | null {
  return useContext(SheetSwipeContext);
}
