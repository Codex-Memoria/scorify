import { useRouter } from 'expo-router';
import type { TourState } from '@/domain/tour/tourState';
import { useServices } from '@/hooks/useServices';

/** The ways out of the tour, each ending it as the service does. */
export interface TourExit {
  /** Ends the tour, whatever step it is on; the player it had created stays. */
  readonly quitKeepingPlayer: () => void;
  /** Ends the tour and deletes the player it had created. */
  readonly quitDroppingPlayer: () => void;
}

/**
 * The ways out of the tour. Once its trial game exists they go back to the home with `router.dismissAll()`, the tour holding
 * the screen until the home is back (useEndTourAtHome): the game is deleted then, never under one of its own screens.
 */
export function useTourExit(state: Readonly<TourState>): TourExit {
  const { tour } = useServices();
  const router = useRouter();
  const leave = ({ dropPlayer }: Readonly<{ dropPlayer: boolean }>): void => {
    if (!state.trial) {
      // The service logs its own failures and never rejects.
      void tour.quit();
      return;
    }
    tour.leave(dropPlayer);
    router.dismissAll();
  };
  return { quitKeepingPlayer: () => leave({ dropPlayer: false }), quitDroppingPlayer: () => leave({ dropPlayer: true }) };
}
