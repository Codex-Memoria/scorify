import React, { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import type { AppState, AppStore } from './store';

const StoreContext = createContext<AppStore | null>(null);

interface StoreProviderProps {
  readonly store: AppStore;
  readonly children: React.ReactNode;
}

/** Gives the views below it the app's store, built once by src/composition.ts. */
export function StoreProvider({ store, children }: Readonly<StoreProviderProps>): React.JSX.Element {
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

/** The part of the state `select` picks, re-rendered when it changes; selectors.ts names each read. */
export function useAppState<T>(select: (state: AppState) => T): T {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useAppState needs a StoreProvider above it');
  return useStore(store, select);
}
