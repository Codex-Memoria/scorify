import type { PlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';
import { createdPlayerId } from '@/domain/tour/createdPlayer';
import { becameFinished } from '@/domain/tour/finishedGame';
import { isTrialStep } from '@/domain/tour/tourSteps';
import type { TourAction, TourState } from '@/domain/tour/tourState';
import { currentStep } from '@/domain/tour/tourState';
import type { AppStore } from '@/store/store';

/** What the tour's watch of the store acts with. */
export interface TourWatchDeps {
  readonly store: AppStore;
  readonly apply: (action: TourAction) => void;
  readonly makeTrial: (gameName: string | undefined, playerId: PlayerId) => Promise<void>;
}

/**
 * Watches the store: the step that waits for a player is complete when one appears, whichever screen made them, and the step that
 * waits for the trial game's end when that game finishes. It lives as long as the store it watches, as the service does.
 */
export function watchTour({ store, apply, makeTrial }: TourWatchDeps): void {
  /** The step that waits for a player goes on with the one the registry gained, and has the trial game made if the tour goes on to it. */
  const watchPlayers = (tour: Readonly<TourState>, before: readonly Player[], after: readonly Player[]): void => {
    const playerId = createdPlayerId(before, after);
    if (!playerId) return;
    apply({ type: 'playerCreated', playerId });
    const next = store.getState().tour;
    if (next && isTrialStep(currentStep(next))) void makeTrial(tour.gameName, playerId);
  };
  store.subscribe((state, before) => {
    const { tour } = state;
    if (!tour) return;
    const step = currentStep(tour);
    if (step === 'createPlayer' && state.players !== before.players) watchPlayers(tour, before.players, state.players);
    if (step === 'lastRound' && tour.trial && becameFinished(before.games, state.games, tour.trial.gameId)) apply({ type: 'next', from: step });
  });
}
