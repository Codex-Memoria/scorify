import { useEffect, useRef } from 'react';
import { TOUR_OFFERED } from '@/domain/preferences';
import { useShownTourScreen } from '@/features/tour/hooks/useShownTourScreen';
import { usePreference } from '@/hooks/usePreference';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/**
 * Offers the guided tour once, as soon as the home shows after the launch screen: yes starts it, no or a swipe
 * down leaves the refusal bubble on the settings button. The answer, whichever it is, ends the offer.
 * @param isLaunched - whether the launch screen has gone.
 */
export function useTourOffer(isLaunched: boolean): void {
  const tr = useT();
  const dialogs = useDialogs();
  const { tour, errors } = useServices();
  const [offerState, setOfferState] = usePreference(TOUR_OFFERED);
  const isHome = useShownTourScreen() === 'home';
  // The dialog stays open across renders: asked once, not once per render that finds the offer pending.
  const isAsking = useRef(false);
  useEffect(() => {
    if (!isLaunched || !isHome || offerState === 'done' || isAsking.current) return;
    isAsking.current = true;
    const { offerTitle, offerMessage, offerAccept, offerDecline } = tr.tour;
    dialogs
      .confirm(offerTitle, offerMessage, offerAccept, { destructive: false, cancelText: offerDecline })
      .then((accepted) => {
        setOfferState('done');
        // The trial game is named like a quick game.
        if (accepted) tour.start(tr.newGame.quickName);
        else tour.decline();
      })
      .catch(errors.record);
  }, [isLaunched, isHome, offerState, tr, dialogs, tour, errors, setOfferState]);
}
