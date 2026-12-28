/** The steps of the guided tour: where each one shows and what it points at, and which of them exist for what the home shows. */

/** The elements a step can point at: on the home and its tab bar, then on the trial game and its end screen. */
export type TourTargetId =
  | 'home.settings'
  | 'home.fromGame'
  | 'home.quick'
  | 'home.running'
  | 'tab.players'
  | 'tab.games'
  | 'tab.history'
  | 'game.table'
  | 'game.chart'
  | 'game.nextRound'
  | 'end.ranking';

/** The bubbles the tour shows; `declined` is the one a refusal of the tour leaves on the settings button. */
export type TourStepId =
  | 'declined'
  | 'settings'
  | 'fromGame'
  | 'quick'
  | 'running'
  | 'players'
  | 'games'
  | 'history'
  | 'createPlayer'
  | 'scoreTable'
  | 'scoreChart'
  | 'lastRound'
  | 'result'
  | 'allDone';

/** The screens a step can show its bubble on, or open with its button. */
export type TourScreenId = 'home' | 'playerSheet' | 'game' | 'roundSheet' | 'end';

/** What the trial game's board shows while a step has its bubble: its score table or its chart. */
export type TourGameView = 'table' | 'chart';

/** Where a step is: the screen its bubble and target are on, and the screen its button opens, if its button does more than go on. */
interface StepPlace {
  readonly screen: TourScreenId;
  readonly target: TourTargetId;
  readonly opens?: TourScreenId;
  /** The view of the trial game's board the step needs under its target. */
  readonly view?: TourGameView;
}

/** What the home shows, which decides the steps that exist. */
export interface TourContext {
  readonly hasRunningGame: boolean;
}

const PLACES: Readonly<Record<TourStepId, StepPlace>> = {
  declined: { screen: 'home', target: 'home.settings' },
  settings: { screen: 'home', target: 'home.settings' },
  fromGame: { screen: 'home', target: 'home.fromGame' },
  quick: { screen: 'home', target: 'home.quick' },
  running: { screen: 'home', target: 'home.running' },
  players: { screen: 'home', target: 'tab.players' },
  games: { screen: 'home', target: 'tab.games' },
  history: { screen: 'home', target: 'tab.history' },
  createPlayer: { screen: 'home', target: 'tab.players', opens: 'playerSheet' },
  scoreTable: { screen: 'game', target: 'game.table', view: 'table' },
  scoreChart: { screen: 'game', target: 'game.chart', view: 'chart' },
  lastRound: { screen: 'game', target: 'game.nextRound', view: 'table', opens: 'roundSheet' },
  result: { screen: 'end', target: 'end.ranking' },
  allDone: { screen: 'end', target: 'end.ranking' },
};

/** The screens of the trial game, each addressed by the game's id. */
const TRIAL_SCREENS: readonly TourScreenId[] = ['game', 'roundSheet', 'end'];

/** The one bubble that follows a refusal. */
export const DECLINED_STEPS: readonly TourStepId[] = ['declined'];

/** The element `step` points at. */
export function targetOf(step: TourStepId): TourTargetId {
  return PLACES[step].target;
}

/** The screen `step`'s bubble shows on, where its target is. */
export function screenOf(step: TourStepId): TourScreenId {
  return PLACES[step].screen;
}

/** The screen `step`'s button opens, none for a step whose button goes on to the next. */
export function opensOf(step: TourStepId): TourScreenId | undefined {
  return PLACES[step].opens;
}

/** The view of the trial game's board `step` has under its bubble, none for a step that leaves it as it is. */
export function viewOf(step: TourStepId): TourGameView | undefined {
  return PLACES[step].view;
}

/** Whether `step` is on the trial game, which has to exist for the step to show. */
export function isTrialStep(step: TourStepId): boolean {
  return TRIAL_SCREENS.includes(screenOf(step));
}

/** The steps of the tour in order; the game in progress has its own only while the home shows one. */
export function tourStepsFor({ hasRunningGame }: Readonly<TourContext>): readonly TourStepId[] {
  const steps: readonly TourStepId[] = [
    'settings',
    'fromGame',
    'quick',
    'running',
    'players',
    'games',
    'history',
    'createPlayer',
    'scoreTable',
    'scoreChart',
    'lastRound',
    'result',
    'allDone',
  ];
  return steps.filter((step) => step !== 'running' || hasRunningGame);
}
