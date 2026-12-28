import type { TourGameView } from '@/domain/tour/tourSteps';
import { viewOf } from '@/domain/tour/tourSteps';
import { currentStep } from '@/domain/tour/tourState';
import { useTour } from '@/store/selectors';

/** The view of a game's board that the step of the guided tour under way has under its bubble; none while no step needs one. */
export function useTourGameView(): TourGameView | undefined {
  const tour = useTour();
  return tour ? viewOf(currentStep(tour)) : undefined;
}
