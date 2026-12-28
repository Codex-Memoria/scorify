import type { TourScreenId, TourStepId } from './tourSteps';
import { opensOf, screenOf } from './tourSteps';

/**
 * What the tour's layer does for a step: shows its bubble over the step's screen, leaves the screen its button
 * opened free of any layer, or holds every other screen blocked.
 */
export type TourLayerState = 'bubble' | 'free' | 'blocked';

/** The states in which the layer is on screen, taking the touches. */
export type HeldLayerState = Exclude<TourLayerState, 'free'>;

/** The layer's state for `step` while `screen` is shown; undefined is a screen the tour has no name for. */
export function tourLayerState(screen: TourScreenId | undefined, step: TourStepId): TourLayerState {
  if (screen === screenOf(step)) return 'bubble';
  return screen !== undefined && screen === opensOf(step) ? 'free' : 'blocked';
}
