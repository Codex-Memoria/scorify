import React from 'react';
import { currentStep } from '@/domain/tour/tourState';
import { TourDepartureVeil } from '@/features/tour/components/TourDepartureVeil';
import { TourLayer } from '@/features/tour/components/TourLayer';
import { useConsentQuestion } from '@/features/tour/hooks/useConsentQuestion';
import { useEndTourAtHome } from '@/features/tour/hooks/useEndTourAtHome';
import { useHeldLayer } from '@/features/tour/hooks/useHeldLayer';
import { useOpenTrialBoard } from '@/features/tour/hooks/useOpenTrialBoard';
import { useTourOffer } from '@/features/tour/hooks/useTourOffer';
import { useTour } from '@/store/selectors';

/** What the tour host needs: whether the launch screen has gone. */
export interface TourHostProps {
  /** True once the launch screen has gone, which is when the tour may be offered. */
  readonly isLaunched: boolean;
}

/** The guided tour at the root of the app (decision 0029): it offers the tour, holds the screen under its layer, ends it at the home, then asks what the app may send. */
export function TourHost({ isLaunched }: Readonly<TourHostProps>): React.JSX.Element | null {
  useTourOffer(isLaunched);
  useConsentQuestion(isLaunched);
  useOpenTrialBoard();
  useEndTourAtHome();
  const tour = useTour();
  const mode = useHeldLayer();
  if (tour?.leaving) return <TourDepartureVeil />;
  if (!tour || !mode) return null;
  // Keyed by step: the layer is rebuilt for each, so a step never shows the last one's target.
  return <TourLayer key={currentStep(tour)} state={tour} mode={mode} />;
}
