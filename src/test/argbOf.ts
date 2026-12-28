import { processColor } from 'react-native';

/**
 * How a native view receives a colour: opaque ARGB, as a number.
 * @throws Error when React Native reads no colour in `color`.
 */
export function argbOf(color: string): number {
  const processed = processColor(color);
  if (typeof processed !== 'number') throw new Error(`React Native reads no colour in "${color}"`);

  return processed;
}
