import React, { useEffect } from 'react';
import type { ErrorBoundaryProps } from 'expo-router';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { FallbackScreen } from './FallbackScreen';

/**
 * Shown when a screen fails to render. It may replace the whole app, theme provider included, so
 * it draws in the default theme; it needs the services and the language above it.
 */
export function CrashScreen({ error, retry }: Readonly<ErrorBoundaryProps>): React.JSX.Element {
  const tr = useT();
  const { errors } = useServices();

  useEffect(() => {
    errors.recordCrash(error);
  }, [errors, error]);

  const share = () => {
    errors.share(tr.errorLog.shareTitle).catch(errors.record);
  };

  return (
    <FallbackScreen
      title={tr.errorLog.crashTitle}
      body={tr.errorLog.crashBody}
      retryLabel={tr.errorLog.retry}
      onRetry={retry}
      link={{ label: tr.errorLog.share, onPress: share }}
    />
  );
}
