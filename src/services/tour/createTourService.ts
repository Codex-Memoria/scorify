import type { PlayerId } from '@/domain/game/ids';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { DECLINED_STEPS, tourStepsFor } from '@/domain/tour/tourSteps';
import type { TourAction, TourState } from '@/domain/tour/tourState';
import { tourReducer } from '@/domain/tour/tourState';
import { createQueue } from '@/lib/queue';
import type { TrialContext } from './trialCases';
import { purgeTrial, startTrial } from './trialCases';
import { watchTour } from './watchTour';

/**
 * The guided tour: its start, its next step and its end; the bubble layer shows the state these keep in the store.
 * Its trial game is made when the player is created and deleted when the tour ends, however it ends.
 */
export interface TourService {
  /**
   * Starts the tour on the steps the home allows when it is called, replacing a tour already running; the trial game of the
   * tour it replaces is deleted.
   * @param gameName - what the trial game is called, in the language shown.
   */
  start(gameName: string): void;
  /** Starts the single bubble that tells a refusal where the tour waits, replacing a tour already running as `start` does. */
  decline(): void;
  /** Goes to the step after `from`, or ends the tour after the last; does nothing once the tour is past `from`. */
  next(from: TourStepId): void;
  /** Ends the tour and deletes its trial game; the player created for it stays. A failure is logged, never thrown. */
  quit(): Promise<void>;
  /**
   * Leaves the trial game: the tour holds the screen, deleting nothing, until `endAtHome` is called once the home is back.
   * The first call decides; a choice not to keep the player is written in the ledger, so a failed delete or a killed app does not lose it.
   * @param dropPlayer - whether the player created for the tour goes with the trial game.
   */
  leave(dropPlayer: boolean): void;
  /** Ends a tour that leaves its trial game: deletes the game, and the player unless kept, then the tour. Once, however often called. */
  endAtHome(): Promise<void>;
  /** Deletes a trial game the app was killed in the middle of, noted in the ledger; a failure is logged, never thrown. */
  purgeLeftovers(): Promise<void>;
}

/** What the tour service is built from: the store it watches, and what makes and deletes the trial game. */
export type TourServiceDeps = TrialContext;

/** Builds the tour service; its trial game is made and deleted one at a time, so a tour quit while it is made deletes it once made. */
export function createTourService(context: TourServiceDeps): TourService {
  const { store, ledger, errors } = context;
  const serialized = createQueue();
  const apply = (action: TourAction): void => {
    const { tour, setTour } = store.getState();
    setTour(tourReducer(tour, action));
  };
  const purge = (): Promise<void> => serialized(() => purgeTrial(context));
  const quit = (): Promise<void> => {
    apply({ type: 'quit' });
    return purge();
  };
  // A tour that starts over another one leaves the other's trial game to be deleted.
  const replaceBy = (action: TourAction): void => {
    const replaced = store.getState().tour;
    apply(action);
    if (replaced?.trial) void purge();
  };
  // The tour stays up while its game is deleted, so its layer lifts on a home already rid of it; a tour started meanwhile is not its own.
  const endTour = async (tour: Readonly<TourState> | undefined): Promise<void> => {
    if (!tour?.leaving) return;
    await purge();
    if (store.getState().tour?.leaving) apply({ type: 'quit' });
  };
  const noteDroppedPlayer = ({ playerId, leaving }: Readonly<TourState>): void => {
    if (!leaving?.dropPlayer || !playerId) return;
    try {
      const trial = ledger.read();
      if (trial) ledger.write({ ...trial, droppedPlayerId: playerId });
    } catch (e) {
      // The player stays: the safe side of a choice that could not be kept.
      errors.record(new Error('Choice not to keep the tour’s player not noted, player kept', { cause: e }));
    }
  };
  let ending: Promise<void> | undefined;
  const makeTrial = async (gameName: string | undefined, playerId: PlayerId): Promise<void> => {
    try {
      if (gameName === undefined) throw new Error('The tour has no name for its trial game');
      const trial = await serialized(() => startTrial(context, playerId, gameName));
      apply({ type: 'trialMade', playerId, trial });
      // Made for a tour that was replaced meanwhile: nothing runs it, so it goes.
      if (store.getState().tour?.trial?.gameId !== trial.gameId) await purge();
    } catch (e) {
      errors.record(new Error('Trial game not made, tour quit', { cause: e }));
      // Only the tour it was for is quit; what the failure left is in the ledger, whoever runs now.
      if (store.getState().tour?.playerId === playerId) apply({ type: 'quit' });
      await purge();
    }
  };
  watchTour({ store, apply, makeTrial });
  return {
    start: (gameName) => {
      const hasRunningGame = store.getState().games.some((game) => game.status === 'running');
      replaceBy({ type: 'start', steps: tourStepsFor({ hasRunningGame }), gameName });
    },
    decline: () => replaceBy({ type: 'start', steps: DECLINED_STEPS }),
    next: (from) => apply({ type: 'next', from }),
    quit,
    leave: (dropPlayer) => {
      apply({ type: 'leave', dropPlayer });
      const { tour } = store.getState();
      if (tour) noteDroppedPlayer(tour);
    },
    endAtHome: () => {
      ending ??= endTour(store.getState().tour).finally(() => {
        ending = undefined;
      });
      return ending;
    },
    purgeLeftovers: () => purge(),
  };
}
