import { createContext, useContext, useRef } from 'react';

/** Closer than this, two presses are one finger the screen read twice: a finger tapping as fast as it can stays above. */
const GHOST_PRESS_MS = 100;

/** When the screen felt a press, on the device's clock; a press from a screen reader carries no time. */
interface TimedPress {
  readonly nativeEvent: { readonly timestamp?: number | undefined };
}

/** Tells whether a press is the ghost of the one before it. */
type GhostFilter = (press: TimedPress) => boolean;

/** The filter the controls of a `SharedPresses` have in common; outside one, each control has its own. */
export const SharedGhostFilter = createContext<GhostFilter | undefined>(undefined);

/**
 * Tells whether a press is the ghost of the one before it, to be ignored. It reads when the screen was touched, not
 * when the press is handled: a slow phone hands over at once two presses made well apart, and both count.
 */
export function useGhostPress(): GhostFilter {
  const shared = useContext(SharedGhostFilter);
  const lastMs = useRef<number | undefined>(undefined);
  if (shared) return shared;

  return ({ nativeEvent: { timestamp } }) => {
    if (timestamp === undefined) return false;
    if (lastMs.current !== undefined && Math.abs(timestamp - lastMs.current) < GHOST_PRESS_MS) return true;
    lastMs.current = timestamp;

    return false;
  };
}
