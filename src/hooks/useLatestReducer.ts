import { useLatestState } from './useLatestState';

/** A reducer's state as drawn and as it stands, and the way to change it. */
export interface LatestReducer<S, A> {
  /** The state the screen shows. */
  readonly drawn: S;
  /** The state after the last action, for a press that comes before it is drawn. */
  readonly latest: () => S;
  /** Applies the action to the latest state, and returns what it makes. */
  readonly dispatch: (action: A) => S;
}

/** A reducer whose state is read at the press: `useReducer` only gives the one last drawn. */
export function useLatestReducer<S, A>(reducer: (state: S, action: A) => S, initial: S): LatestReducer<S, A> {
  const { drawn, latest, set } = useLatestState(() => initial);
  const dispatch = (action: A): S => {
    const next = reducer(latest(), action);
    set(next);

    return next;
  };

  return { drawn, latest, dispatch };
}
