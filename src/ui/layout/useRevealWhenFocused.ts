import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { useFocusedFieldTracker } from './FocusedFieldProvider';

/** What a field wires to the block it keeps in view: the block's handle and the focus events of its input. */
export interface RevealWhenFocused {
  readonly blockRef: RefObject<HostInstance | null>;
  readonly onFocus: () => void;
  readonly onBlur: () => void;
}

/** Has the scroll view around a field keep `blockRef`, the input and what hangs under it, above the footer while it is focused. */
export function useRevealWhenFocused(): RevealWhenFocused {
  const tracker = useFocusedFieldTracker();
  const blockRef = useRef<HostInstance>(null);
  useEffect(() => {
    const block = blockRef.current;
    return () => {
      if (block) tracker.blur(block);
    };
  }, [tracker]);
  return {
    blockRef,
    onFocus: () => {
      if (blockRef.current) tracker.focus(blockRef.current);
    },
    onBlur: () => {
      if (blockRef.current) tracker.blur(blockRef.current);
    },
  };
}
