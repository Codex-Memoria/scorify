import type { GameId, PlayerId } from '@/domain/game/ids';
import type { TrialCast } from './trialCast';
import type { TourStepId } from './tourSteps';
import { opensOf } from './tourSteps';

/** The trial game the tour made, and the names its other seats were given. */
export interface TrialTable {
  readonly gameId: GameId;
  readonly cast: TrialCast;
}

/** A tour on its way out of its trial game: it holds the screen until the home is back, then deletes the game, and the player unless kept. */
export interface TourDeparture {
  readonly dropPlayer: boolean;
}

/**
 * A tour under way: its steps in order, the one shown, the name the trial game takes, the player it had created once that
 * step is past, the trial game once that exists, and its way out once it leaves that game.
 */
export interface TourState {
  readonly steps: readonly TourStepId[];
  readonly index: number;
  readonly gameName?: string;
  readonly playerId?: PlayerId;
  readonly trial?: TrialTable;
  readonly leaving?: TourDeparture;
}

/**
 * What moves a tour: it starts on its steps, goes on to the next one, goes on with the player it had created, holds the
 * trial game made for it, leaves that game, or is quit.
 */
export type TourAction =
  | { readonly type: 'start'; readonly steps: readonly TourStepId[]; readonly gameName?: string }
  /** `from` is the step shown when it was asked. */
  | { readonly type: 'next'; readonly from: TourStepId }
  | { readonly type: 'playerCreated'; readonly playerId: PlayerId }
  | { readonly type: 'trialMade'; readonly playerId: PlayerId; readonly trial: TrialTable }
  | { readonly type: 'leave'; readonly dropPlayer: boolean }
  | { readonly type: 'quit' };

/** The tour after `action`; none (undefined) once it is quit, past its last step, or started on no step. */
export function tourReducer(state: Readonly<TourState> | undefined, action: Readonly<TourAction>): TourState | undefined {
  switch (action.type) {
    case 'start':
      return action.steps.length > 0
        ? { steps: action.steps, index: 0, ...(action.gameName === undefined ? {} : { gameName: action.gameName }) }
        : undefined;
    case 'next':
      // Asked twice from one step, as by a quick double press, it goes on once.
      return state && currentStep(state) === action.from ? advance(state, {}) : state;
    case 'playerCreated':
      return advance(state, { playerId: action.playerId });
    case 'trialMade':
      // A trial made for a tour that was quit, or for another player's, belongs to no tour that runs now.
      return state?.playerId === action.playerId ? { ...state, trial: action.trial } : state;
    case 'leave':
      // The first way out holds: a Back pressed on the way home must not undo the choice made. There is nothing to leave before the trial game exists.
      return state?.trial && !state.leaving ? { ...state, leaving: { dropPlayer: action.dropPlayer } } : state;
    case 'quit':
      return undefined;
  }
}

/** The step the tour shows. */
export function currentStep(state: Readonly<TourState>): TourStepId {
  const step = state.steps[state.index];
  if (step === undefined) throw new Error(`tour step ${state.index} is out of range`);
  return step;
}

/** Whether the button of the step shown ends the tour: on its last step, unless that button opens a screen. */
export function hasClosingButton(state: Readonly<TourState>): boolean {
  return state.index === state.steps.length - 1 && opensOf(currentStep(state)) === undefined;
}

function advance(state: Readonly<TourState> | undefined, kept: Readonly<Pick<TourState, 'playerId'>>): TourState | undefined {
  return state && state.index + 1 < state.steps.length ? { ...state, ...kept, index: state.index + 1 } : undefined;
}
