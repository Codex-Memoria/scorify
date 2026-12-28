import { useRef, useState } from 'react';

/** A state as drawn and as it stands, with how to set it. */
export interface LatestState<S> {
  /** The value the screen shows. */
  readonly drawn: S;
  /** The value last set, for a press that comes before the last one is drawn. */
  readonly latest: () => S;
  readonly set: (next: S) => void;
}

/** Keeps a value that quick presses build on: each reads `latest`, so none starts from a drawing the press before it made stale. */
export function useLatestState<S>(initial: () => S): LatestState<S> {
  const [drawn, setDrawn] = useState(initial);
  const current = useRef(drawn);
  const set = (next: S): void => {
    current.current = next;
    setDrawn(() => next);
  };

  return { drawn, latest: () => current.current, set };
}
