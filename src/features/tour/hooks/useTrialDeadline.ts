import { useEffect, useEffectEvent } from 'react';
import { useServices } from '@/hooks/useServices';

/** How long a tour waits for its trial game to be made before it ends: five writes to the disk, a few seconds at worst. */
export const TRIAL_CAP_MS = 10_000;

/**
 * Ends the tour, logged, if its trial game is still not made TRIAL_CAP_MS after `isMaking` began: until then the layer
 * holds the screen on a veil with no bubble, which only Android's back button leaves.
 * @param isMaking - whether the tour waits for its trial game.
 * @param onLate - what ends the tour.
 */
export function useTrialDeadline(isMaking: boolean, onLate: () => void): void {
  const { errors } = useServices();
  // An event, not a dependency: a new callback on each render must not start the wait over.
  const end = useEffectEvent(onLate);
  useEffect(() => {
    if (!isMaking) return undefined;
    const timer = setTimeout(() => {
      errors.record(new Error('The trial game was not made in time; tour ended'));
      end();
    }, TRIAL_CAP_MS);
    return () => clearTimeout(timer);
  }, [isMaking, errors]);
}
