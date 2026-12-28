import { useSegments } from 'expo-router';
import type { TourScreenId } from '@/domain/tour/tourSteps';
import { tourScreenOf } from '@/features/tour/utils/tourScreens';

/** The screen of the tour that is shown, undefined for any other. */
export function useShownTourScreen(): TourScreenId | undefined {
  return tourScreenOf(useSegments());
}
