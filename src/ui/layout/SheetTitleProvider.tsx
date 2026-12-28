import React, { createContext, useContext } from 'react';
import type { HostInstance } from 'react-native';

type TitleRef = React.RefObject<HostInstance | null>;

interface SheetTitleProviderProps {
  readonly titleRef: TitleRef;
  readonly children: React.ReactNode;
}

const SheetTitleContext = createContext<TitleRef | null>(null);

/** Tells a sheet's title which handle the window keeps, to move the screen reader's focus to it once shown. */
export function SheetTitleProvider({ titleRef, children }: Readonly<SheetTitleProviderProps>): React.JSX.Element {
  return <SheetTitleContext.Provider value={titleRef}>{children}</SheetTitleContext.Provider>;
}

/** The ref a sheet's title takes so its window can focus it, or null outside a window. */
export function useSheetTitleRef(): TitleRef | null {
  return useContext(SheetTitleContext);
}
