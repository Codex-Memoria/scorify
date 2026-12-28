import { useServices } from '@/hooks/useServices';
import { useIsConsentNoted } from '@/store/selectors';

/** Takes down the note that the answer about sending errors and usage was taken; none while there is no such note. */
export function useConsentNote(): (() => void) | undefined {
  const { telemetry } = useServices();

  return useIsConsentNoted() ? telemetry.closeNote : undefined;
}
