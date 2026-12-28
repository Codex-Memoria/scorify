import React from 'react';
import { ServicesContext } from '@/hooks/useServices';
import type { Services } from '@/services/createServices';

interface ServicesProviderProps {
  readonly services: Services;
  readonly children: React.ReactNode;
}

/** Gives the views below it the services, built once by src/composition.ts. */
export function ServicesProvider({ services, children }: Readonly<ServicesProviderProps>): React.JSX.Element {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
