import { createContext, useContext } from 'react';
import type { Services } from '@/services/createServices';

/** The services the root layout hands down, built once by src/composition.ts. */
export const ServicesContext = createContext<Services | null>(null);

/** The app's services, for a view to call its use cases. */
export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices needs a ServicesProvider above it');
  return services;
}
