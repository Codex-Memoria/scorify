import { useLocalSearchParams } from 'expo-router';

/** A search parameter of the route, undefined when absent; a repeated one (`?id=a&id=b`) gives its first value. */
export function useRouteParam(name: string): string | undefined {
  const value = useLocalSearchParams()[name];
  return Array.isArray(value) ? value[0] : value;
}

/**
 * The `[id]` segment of a route under one: file-based routing always fills it, so a route without
 * one is a bug in the navigation that led there.
 */
export function useRouteId(): string {
  const id = useRouteParam('id');
  if (id === undefined) throw new Error('Route without an id');
  return id;
}
