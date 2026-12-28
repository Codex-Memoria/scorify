import type { HeldLayerState } from '@/domain/tour/tourLayerState';
import { tourLayerState } from '@/domain/tour/tourLayerState';
import { currentStep } from '@/domain/tour/tourState';
import { useShownTourScreen } from '@/features/tour/hooks/useShownTourScreen';
import { useTour } from '@/store/selectors';

/** The state of the layer that holds the screen under it, undefined while no tour runs or the tour leaves the screen free. */
export function useHeldLayer(): HeldLayerState | undefined {
  const tour = useTour();
  const screen = useShownTourScreen();
  if (!tour) return undefined;
  const layer = tourLayerState(screen, currentStep(tour));
  return layer === 'free' ? undefined : layer;
}
