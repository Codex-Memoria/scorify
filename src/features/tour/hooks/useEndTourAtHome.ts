import { useEffect } from 'react';
import { useShownTourScreen } from '@/features/tour/hooks/useShownTourScreen';
import { useServices } from '@/hooks/useServices';
import { useTour } from '@/store/selectors';

/** How long a tour leaving its trial game waits for the home before it ends where it is, so its layer never holds the screen for good. */
export const DEPARTURE_CAP_MS = 2000;

/**
 * Ends a tour leaving its trial game once the home is back: the game's screens are gone by then, so none shows the game
 * deleted. Past DEPARTURE_CAP_MS without the home, it ends anyway and logs it.
 */
export function useEndTourAtHome(): void {
  const { tour, errors } = useServices();
  const isLeaving = useTour()?.leaving !== undefined;
  const isHome = useShownTourScreen() === 'home';
  useEffect(() => {
    if (!isLeaving) return undefined;
    if (isHome) {
      // The service logs its own failures and never rejects.
      void tour.endAtHome();
      return undefined;
    }
    const timer = setTimeout(() => {
      errors.record(new Error('The home never came back after the trial game; tour ended where it was'));
      void tour.endAtHome();
    }, DEPARTURE_CAP_MS);
    return () => clearTimeout(timer);
  }, [isLeaving, isHome, tour, errors]);
}
