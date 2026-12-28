import React, { createContext, useContext, useState } from 'react';
import type { TourTargets } from './createTourTargets';
import { createTourTargets } from './createTourTargets';

interface TourTargetsProviderProps {
  readonly children: React.ReactNode;
}

const TourTargetsContext = createContext<TourTargets | null>(null);

/** Holds the views of the screens below it that a guided tour can point at. */
export function TourTargetsProvider({ children }: Readonly<TourTargetsProviderProps>): React.JSX.Element {
  const [targets] = useState(createTourTargets);
  return <TourTargetsContext.Provider value={targets}>{children}</TourTargetsContext.Provider>;
}

/** The tour targets of the nearest TourTargetsProvider. */
export function useTourTargets(): TourTargets {
  const targets = useContext(TourTargetsContext);
  if (!targets) throw new Error('useTourTargets needs a TourTargetsProvider above it');
  return targets;
}
