import type { ViewStyle } from 'react-native';

/** A button's shadow, dropped as the button sinks `depth` pt onto it while pressed. */
export function pressShadow(shadow: string | undefined, pressed: boolean, depth = 2): ViewStyle {
  return pressed ? { boxShadow: undefined, transform: [{ translateY: depth }] } : { boxShadow: shadow };
}
