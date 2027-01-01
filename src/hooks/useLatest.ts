import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

/** `value` as last drawn, for a handler kept since an earlier drawing. */
export function useLatest<T>(value: T): RefObject<T> {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  });

  return latest;
}
