import React from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue } from 'react-native-reanimated';
import type { Matrix4 } from '@shopify/react-native-skia';

/**
 * Stand-in for @shopify/react-native-skia, which needs its native JSI bindings: the chart's shapes render as host
 * elements named after them, keeping their props, while its readout, avatars and accessibility, plain views, render as usual.
 */

/** The 4x4 identity matrix: the zoom stays at the whole game. */
export const IDENTITY: Matrix4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** The builder a path is drawn with, as the commands it records: `['M' | 'L', x, y]`. */
interface PathBuilder {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
}

/** A Skia shape as a host element named after it, its props kept, so a test reads what the chart drew. */
function shape(name: string): (props: { readonly children?: React.ReactNode }) => React.JSX.Element {
  const Shape = (props: { readonly children?: React.ReactNode }): React.JSX.Element => React.createElement(name, props, props.children);
  Shape.displayName = name;

  return Shape;
}

/** No font is ever loaded: Victory draws no axis labels in tests. */
export const useFont = (): null => null;
/** A point, as Skia builds it. */
export const vec = (x: number, y: number): { x: number; y: number } => ({ x, y });
/** A rectangle, as Skia builds it. */
export const rect = (x: number, y: number, width: number, height: number): { x: number; y: number; width: number; height: number } => ({
  x,
  y,
  width,
  height,
});
/** Skia's clipping group. */
export const Group = shape('SkiaGroup');
/** Skia's path shape. */
export const Path = shape('SkiaPath');
/** Skia's line shape. */
export const Line = shape('SkiaLine');
/** Skia's text shape. */
export const Text = shape('SkiaText');
/** Skia's dash effect on a path or line. */
export const DashPathEffect = shape('SkiaDash');

/** Skia's path value: the commands `build` records, in a derived value like the real hook, so they are worked out where it works them out. */
export const usePathValue = (build: (builder: PathBuilder) => void): SharedValue<(string | number)[][]> =>
  useDerivedValue(() => {
    const commands: (string | number)[][] = [];
    build({ moveTo: (x, y) => commands.push(['M', x, y]), lineTo: (x, y) => commands.push(['L', x, y]) });
    return commands;
  });
