import React from 'react';
import { View } from 'react-native';
import { act, screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { TourTargetId } from '@/domain/tour/tourSteps';
import { targetOf, tourStepsFor } from '@/domain/tour/tourSteps';
import { TourHost } from '@/features/tour/components/TourHost';
import { useTourTarget } from '@/hooks/useTourTarget';
import fr from '@/i18n/fr';
import { testApp } from '@/test/testApp';

const STEPS_WITHOUT_RUNNING_GAME = tourStepsFor({ hasRunningGame: false });

/** How many steps the tour has when the home shows no game in progress. */
export const TOUR_STEP_COUNT = STEPS_WITHOUT_RUNNING_GAME.length;

/** The position of the player step in that tour: right after the home's bubbles. */
export const PLAYER_STEP_INDEX = STEPS_WITHOUT_RUNNING_GAME.indexOf('createPlayer');

/** Every place of the home and of its tab bar that a bubble points at, each once. */
const HOME_TARGETS: readonly TourTargetId[] = [...new Set(tourStepsFor({ hasRunningGame: true }).map(targetOf))].filter(
  (target) => target.startsWith('home.') || target.startsWith('tab.')
);

interface TourPlaceProps {
  readonly target: TourTargetId;
}

function TourPlace({ target }: Readonly<TourPlaceProps>): React.JSX.Element {
  return <View {...useTourTarget(target)} testID={target} />;
}

/** Stands in for the home and its tab bar: only the places the tour points at, each found by its target's id. */
function HomePlaces(): React.JSX.Element {
  return (
    <>
      {HOME_TARGETS.map((target) => (
        <TourPlace key={target} target={target} />
      ))}
    </>
  );
}

/** What the root layout tells the tour's host. */
interface TourOverHomeProps {
  readonly isLaunched?: boolean;
}

/** The home and the tour's host over it, as the root layout stacks them. */
export function TourOverHome({ isLaunched = true }: Readonly<TourOverHomeProps>): React.JSX.Element {
  return (
    <>
      <HomePlaces />
      <TourHost isLaunched={isLaunched} />
    </>
  );
}

/** Starts the tour the way the home does, the trial game named as a quick game. */
export function startTour(): Promise<void> {
  return act(async () => testApp().services.tour.start(fr.newGame.quickName));
}

/** The title of the bubble called `name`, once it shows. */
export function titleOf(name: string): Promise<TestInstance> {
  return screen.findByRole('header', { name });
}
