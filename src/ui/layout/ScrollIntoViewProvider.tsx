import React, { createContext, useContext } from 'react';
import type { ScrollIntoView } from './scrollIntoView';

interface ScrollIntoViewProviderProps {
  readonly scrollIntoView: ScrollIntoView;
  readonly children: React.ReactNode;
}

const ScrollIntoViewContext = createContext<ScrollIntoView | undefined>(undefined);

/** Tells the views below which scroll view they can be brought into sight in. */
export function ScrollIntoViewProvider({ scrollIntoView, children }: Readonly<ScrollIntoViewProviderProps>): React.JSX.Element {
  return <ScrollIntoViewContext.Provider value={scrollIntoView}>{children}</ScrollIntoViewContext.Provider>;
}

/** The scroll that brings a view into sight, undefined outside a scroll view that offers it. */
export function useScrollIntoView(): ScrollIntoView | undefined {
  return useContext(ScrollIntoViewContext);
}
