import { DomainError } from '@/domain/errors';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';

/**
 * What to tell the user about a failure: the rule they broke, or `fallback` for anything
 * unexpected, which also goes to the error log. Raw error text never reaches the screen.
 */
export function useErrorMessage(): (error: unknown, fallback?: string) => string {
  const tr = useT();
  const { errors } = useServices();
  return (error: unknown, fallback?: string) => {
    if (error instanceof DomainError) return tr.errors[error.key];
    errors.record(error);
    return fallback ?? tr.errors.actionFailed;
  };
}
