import React, { createContext, useContext } from 'react';
import type { FocusedFieldTracker } from './useRevealFocusedField';

interface FocusedFieldProviderProps {
  readonly tracker: FocusedFieldTracker;
  readonly children: React.ReactNode;
}

/** Outside a scroll view that reveals fields, a field has nothing to tell. */
const NO_TRACKER: FocusedFieldTracker = { focus: () => undefined, blur: () => undefined };

const FocusedFieldContext = createContext(NO_TRACKER);

/** Tells the fields below which scroll view keeps the one being typed in above the footer. */
export function FocusedFieldProvider({ tracker, children }: Readonly<FocusedFieldProviderProps>): React.JSX.Element {
  return <FocusedFieldContext.Provider value={tracker}>{children}</FocusedFieldContext.Provider>;
}

/** Where a field reports its focus, so the scroll view around it can reveal it. */
export function useFocusedFieldTracker(): FocusedFieldTracker {
  return useContext(FocusedFieldContext);
}
