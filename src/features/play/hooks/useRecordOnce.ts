import { useEffect, useRef } from 'react';
import { useServices } from '@/hooks/useServices';

/** No failure, one list for every render, so that an effect on it does not run again. */
export const NO_FAILURES: readonly Error[] = [];

/**
 * Logs each of `failures` the first time the component meets it, told apart by message: a re-render,
 * a registered guest or an edited game builds the same failures again without logging them twice.
 */
export function useRecordOnce(failures: readonly Error[]): void {
  const { errors } = useServices();
  const recorded = useRef(new Set<string>());
  useEffect(() => {
    for (const failure of failures) {
      if (recorded.current.has(failure.message)) continue;
      recorded.current.add(failure.message);
      errors.record(failure);
    }
  }, [failures, errors]);
}
