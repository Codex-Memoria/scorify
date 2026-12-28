import type { StateCreator } from 'zustand';
import type { TourState } from '@/domain/tour/tourState';

/** The guided tour under way, which settings and home share while the bubble layer at the root shows it. */
export interface TourSlice {
  /** The tour and its step; none while no tour runs. */
  readonly tour: TourState | undefined;
  setTour(tour: TourState | undefined): void;
}

/** Builds the tour slice of the app's store. */
export const createTourSlice: StateCreator<TourSlice> = (set) => ({
  tour: undefined,
  setTour: (tour) => set({ tour }),
});
