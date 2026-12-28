import { useEffect, useRef } from 'react';
import { CONSENT_QUESTION, TOUR_OFFERED } from '@/domain/preferences';
import { useShownTourScreen } from '@/features/tour/hooks/useShownTourScreen';
import { usePreference } from '@/hooks/usePreference';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useTour } from '@/store/selectors';
import { useDialogs } from '@/ui/feedback/useDialogs';

/**
 * Asks once whether the app may send its errors and usage, on the home, when the guided tour was answered and none runs
 * (decision 0048). A swipe down is a refusal.
 * @param isLaunched - whether the launch screen has gone.
 */
export function useConsentQuestion(isLaunched: boolean): void {
  const tr = useT();
  const dialogs = useDialogs();
  const { telemetry, errors } = useServices();
  const [questionState] = usePreference(CONSENT_QUESTION);
  const [offerState] = usePreference(TOUR_OFFERED);
  const isTourOver = useTour() === undefined && offerState === 'done';
  const isHome = useShownTourScreen() === 'home';
  const isDue = telemetry.isOffered() && questionState === 'pending' && isLaunched && isHome && isTourOver;
  // The dialog stays open across renders: asked once, not once per render that finds the question pending.
  const isAsking = useRef(false);
  useEffect(() => {
    if (!isDue || isAsking.current) return;
    isAsking.current = true;
    const { askTitle, askMessage, accept, decline } = tr.telemetry;
    dialogs
      .confirm(askTitle, askMessage, accept, { destructive: false, isEven: true, cancelText: decline })
      .then(telemetry.answer)
      .catch(errors.record);
  }, [isDue, tr, dialogs, telemetry, errors]);
}
