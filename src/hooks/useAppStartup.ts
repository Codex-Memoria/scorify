import { useCallback, useEffect, useState } from 'react';
import { NewerDatabaseError } from '@/domain/errors';
import { useServices } from '@/hooks/useServices';

/** Why the start failed: data a newer version of the app wrote (decision 0034), or anything else. */
type StartupFailure = 'newerData' | 'other';

/**
 * The app's start. Says why it failed, logged, and retries, since a start that failed can run
 * again.
 */
export function useAppStartup(): { readonly failure: StartupFailure | null; readonly retry: () => void } {
  const { app, errors } = useServices();
  const [failure, setFailure] = useState<StartupFailure | null>(null);
  // Stable, so the start runs once on mount rather than on every render.
  const start = useCallback((): void => {
    app.start().catch((e: unknown) => {
      errors.record(e);
      setFailure(e instanceof NewerDatabaseError ? 'newerData' : 'other');
    });
  }, [app, errors]);
  useEffect(start, [start]);
  return {
    failure,
    retry: () => {
      setFailure(null);
      start();
    },
  };
}
