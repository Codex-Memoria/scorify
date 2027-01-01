import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { useFocusedFieldTracker } from './FocusedFieldProvider';
import type { Measurable } from './useRevealFocusedField';

/** What a field wires to the block it keeps in view: the block's handle and the focus events of its input. */
export interface RevealWhenFocused {
  readonly blockRef: RefObject<HostInstance | null>;
  readonly onFocus: () => void;
  readonly onBlur: () => void;
}

/**
 * Has the scroll view around a field keep `blockRef`, the input and what hangs under it, above the footer while it is focused.
 * @param roomBelowPt - how much under the block to keep in view with it, as the rest of the row it sits in.
 */
export function useRevealWhenFocused(roomBelowPt = 0): RevealWhenFocused {
  const tracker = useFocusedFieldTracker();
  const blockRef = useRef<HostInstance>(null);
  const [block] = useState<Measurable>(() => ({
    measureInWindow: (callback) => blockRef.current?.measureInWindow((x, y, width, height) => callback(x, y, width, height + roomBelowPt)),
  }));
  useEffect(() => () => tracker.blur(block), [tracker, block]);

  return { blockRef, onFocus: () => (blockRef.current ? tracker.focus(block) : undefined), onBlur: () => tracker.blur(block) };
}
