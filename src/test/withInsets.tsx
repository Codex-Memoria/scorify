import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

/** The edges of the screen a phone keeps clear, in points; an edge not given is 0. */
interface Insets {
  readonly top?: number;
  readonly bottom?: number;
}

/** The size of the window; a 390 × 844 phone by default. */
interface Frame {
  readonly width: number;
  readonly height: number;
}

interface WrapperProps {
  readonly children: React.ReactNode;
}

/** A wrapper that gives its children a phone whose safe area has the `insets`, for `renderHook` and `render`. */
export function withInsets(
  { top = 0, bottom = 0 }: Readonly<Insets>,
  { width, height }: Readonly<Frame> = { width: 390, height: 844 }
): (props: Readonly<WrapperProps>) => React.JSX.Element {
  const metrics = { frame: { x: 0, y: 0, width, height }, insets: { top, bottom, left: 0, right: 0 } };
  return function InsetsWrapper({ children }: Readonly<WrapperProps>): React.JSX.Element {
    return <SafeAreaProvider initialMetrics={metrics}>{children}</SafeAreaProvider>;
  };
}
