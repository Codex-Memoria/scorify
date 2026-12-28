import { useRef, useState } from 'react';
import type { AccessibilityActionEvent, GestureResponderEvent, LayoutChangeEvent } from 'react-native';

/** The share being dragged, out of `total`, and whether the bar takes touches. */
export interface SplitDragInput {
  readonly value: number;
  readonly total: number;
  readonly disabled: boolean;
  readonly onChange: (value: number) => void;
}

/** The bar's touch and screen reader handlers, to spread on the view that holds it. */
export interface SplitDragHandlers {
  readonly onLayout: (e: LayoutChangeEvent) => void;
  readonly onTouchStart: (e: GestureResponderEvent) => void;
  readonly onMoveShouldSetResponder: (e: GestureResponderEvent) => boolean;
  readonly onResponderGrant: (e: GestureResponderEvent) => boolean;
  readonly onResponderMove: (e: GestureResponderEvent) => void;
  readonly onResponderTerminationRequest: () => boolean;
  readonly onAccessibilityAction: (e: AccessibilityActionEvent) => void;
}

/** How far the finger moves sideways before the bar takes the drag. */
const DRAG_SLOP_PT = 6;

/**
 * Drags the left share of a bar into place, or steps it for screen readers. The bar only takes a
 * sideways drag, so a scroll that starts on it scrolls the sheet; positions are read against the bar.
 */
export function useSplitDrag({ value, total, disabled, onChange }: Readonly<SplitDragInput>): SplitDragHandlers {
  const [width, setWidth] = useState(0);
  // Page x of the bar's left edge, and where the finger first came down.
  const origin = useRef(0);
  const start = useRef({ x: 0, y: 0 });
  const clamp = (v: number) => Math.min(total, Math.max(0, v));
  const at = (pageX: number) => (width > 0 ? clamp(Math.round(((pageX - origin.current) / width) * total)) : value);
  return {
    onLayout: (e) => setWidth(e.nativeEvent.layout.width),
    onTouchStart: (e) => {
      start.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    },
    onMoveShouldSetResponder: (e) => {
      const dx = Math.abs(e.nativeEvent.pageX - start.current.x);
      return !disabled && dx > DRAG_SLOP_PT && dx > Math.abs(e.nativeEvent.pageY - start.current.y);
    },
    onResponderGrant: (e) => {
      origin.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
      onChange(at(e.nativeEvent.pageX));
      // Blocks the native scroll view while the drag lasts.
      return true;
    },
    onResponderMove: (e) => onChange(at(e.nativeEvent.pageX)),
    onResponderTerminationRequest: () => false,
    onAccessibilityAction: (e) => onChange(clamp(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))),
  };
}
