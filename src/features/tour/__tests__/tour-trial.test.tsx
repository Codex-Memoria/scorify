import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { ScrollView, View } from 'react-native';
import type { TestInstance } from 'test-renderer';
import type { GameId } from '@/domain/game/ids';
import { currentStep } from '@/domain/tour/tourState';
import type { TourStepId } from '@/domain/tour/tourSteps';
import { tourStepsFor } from '@/domain/tour/tourSteps';
import { trialScores } from '@/domain/tour/trialGame';
import { TourHost } from '@/features/tour/components/TourHost';
import { DEPARTURE_CAP_MS } from '@/features/tour/hooks/useEndTourAtHome';
import { TRIAL_CAP_MS } from '@/features/tour/hooks/useTrialDeadline';
import EndScreen from '@/features/play/screens/EndScreen';
import GameScreen from '@/features/play/screens/GameScreen';
import fr from '@/i18n/fr';
import { modalLayers, modalOf } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { installBackButton } from '@/test/backButton';
import { measurableAt, measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams, setSegments } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

/** A mocked native view as `measureInWindow` sees it: which one it is shows in its props. */
interface MeasuredView {
  readonly props?: { readonly accessibilityViewIsModal?: boolean; readonly nestedScrollEnabled?: boolean };
}
type MeasureCallback = (x: number, y: number, width: number, height: number) => void;

const BOARD = ['game', '[id]'];
const ROUND_SHEET = ['game', '[id]', 'round'];
const END = ['game', '[id]', 'end'];
const HOME = ['(tabs)'];
const backButton = installBackButton();

/** The home back on screen, as `router.dismissAll` leaves it once its transition is over. */
const arriveHome = (): Promise<void> => act(async () => setSegments(HOME));

/** The board of the trial game and the tour's host over it, as the root layout stacks them. */
function TourOverBoard(): React.JSX.Element {
  return (
    <>
      <GameScreen />
      <TourHost isLaunched />
    </>
  );
}

/** The end screen of the trial game and the tour's host over it. */
function TourOverEnd(): React.JSX.Element {
  return (
    <>
      <EndScreen />
      <TourHost isLaunched />
    </>
  );
}

const titleOf = (name: string) => screen.findByRole('header', { name });
/** A text of the screen under the tour's layer, which is modal and so hides what is under it from the default queries. */
const underLayer = (text: string): TestInstance | null => screen.queryByText(text, { includeHiddenElements: true });
const press = (name: string): Promise<void> => userEvent.press(screen.getByRole('button', { name }));
const stepOfTour = (): TourStepId => currentStep(required(testApp().store.getState().tour, 'the tour'));
const playerNames = (): readonly string[] =>
  testApp()
    .store.getState()
    .players.map((player) => player.name);

/** The tour with its player Zoe created and its trial game made, as the player sheet leaves them, shown on `segments` at `step`. */
async function reachTrialStep(step: TourStepId, segments: readonly string[] = BOARD): Promise<GameId> {
  const steps = tourStepsFor({ hasRunningGame: false });
  testApp()
    .store.getState()
    .setTour({ steps, index: steps.indexOf('createPlayer'), gameName: fr.newGame.quickName });
  await testApp().services.players.save({ name: 'Zoe', avatar: 'superhero' });
  const { gameId } = await waitFor(() => required(testApp().store.getState().tour?.trial, 'the trial game'));
  while (stepOfTour() !== step) testApp().services.tour.next(stepOfTour());
  setParams({ id: gameId });
  setSegments(segments);
  return gameId;
}

/** What each of the four seats of the trial game scores in its last round, in seating order. */
const LAST_ROUND_SCORES: readonly number[] = [10, 20, 30, 40];

/** Enters the last round, which ends the trial game on its round limit. */
async function enterLastRound(gameId: GameId): Promise<void> {
  const game = required(
    testApp()
      .store.getState()
      .games.find((candidate) => candidate.id === gameId),
    'the trial game'
  );
  const scores = trialScores(seatIdsOf(game, LAST_ROUND_SCORES.length), LAST_ROUND_SCORES);
  await act(async () => void (await testApp().services.games.submitRound(gameId, scores)));
}

beforeEach(() => {
  resetApp();
  resetRouter();
  measureViewsAt({ x: 20, y: 100, width: 100, height: 50 });
});

afterEach(() => {
  jest.useRealTimers();
  stopMeasuringViews();
  jest.restoreAllMocks();
});

describe('the tour on the board of the trial game', () => {
  it('describes the score table, which shows the players of the trial game, with two rounds played out of three', async () => {
    await reachTrialStep('scoreTable');

    await renderApp(<TourOverBoard />);

    expect(await titleOf(fr.tour.scoreTableTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.steps.scoreTable)).toBeOnTheScreen();
    expect(underLayer('Alice')).not.toBeNull();
    expect(underLayer(fr.roundWords.round.progress(2, 3))).not.toBeNull();
    expect(underLayer(fr.chart.cumulative)).toBeNull();
  });

  it('shows the chart under its bubble, whichever view the board was left on', async () => {
    await reachTrialStep('scoreChart');

    await renderApp(<TourOverBoard />);

    expect(await titleOf(fr.tour.scoreChartTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.steps.scoreChart)).toBeOnTheScreen();
    expect(underLayer(fr.chart.cumulative)).not.toBeNull();
    expect(underLayer(fr.roundWords.round.progress(2, 3))).toBeNull();
  });

  it('goes from the table to the chart, then to the last round, with « Next »', async () => {
    await reachTrialStep('scoreTable');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.scoreTableTitle);

    await press(fr.tour.next);
    expect(await titleOf(fr.tour.scoreChartTitle)).toBeOnTheScreen();
    expect(underLayer(fr.chart.cumulative)).not.toBeNull();

    await press(fr.tour.next);
    expect(await titleOf(fr.tour.lastRoundTitle)).toBeOnTheScreen();
    expect(underLayer(fr.roundWords.round.progress(2, 3))).not.toBeNull();
    expect(underLayer(fr.chart.cumulative)).toBeNull();
  });

  it('describes the last round, whose button opens its sheet once however many times it is pressed', async () => {
    const gameId = await reachTrialStep('lastRound');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.lastRoundTitle);
    // The board was opened by the tour as the game was made.
    router.push.mockClear();

    await press(fr.tour.lastRoundButton);
    await press(fr.tour.lastRoundButton);

    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: gameId } });
    expect(screen.getByText(fr.tour.steps.lastRound)).toBeOnTheScreen();
  });

  it('leaves the round sheet free of its layer and of its back handler, and shows its bubble again when the sheet is cancelled', async () => {
    await reachTrialStep('lastRound');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.lastRoundTitle);
    await press(fr.tour.lastRoundButton);

    await act(async () => setSegments(ROUND_SHEET));

    const taken = await act(() => backButton.press());

    expect(modalLayers(screen)).toHaveLength(0);
    expect(taken).toBe(false);
    expect(stepOfTour()).toBe('lastRound');
    await act(async () => setSegments(BOARD));
    expect(await titleOf(fr.tour.lastRoundTitle)).toBeOnTheScreen();
  });

  it('goes on to the end screen steps when the last round ends the game, holding the screen meanwhile', async () => {
    const gameId = await reachTrialStep('lastRound');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.lastRoundTitle);
    await press(fr.tour.lastRoundButton);
    await act(async () => setSegments(ROUND_SHEET));

    await enterLastRound(gameId);

    expect(stepOfTour()).toBe('result');
    expect(modalLayers(screen)).toHaveLength(1);
    expect(screen.queryByRole('header', { name: fr.tour.lastRoundTitle })).toBeNull();
  });

  it('is quit by its link: back to the home, then the trial game deleted, the user’s player kept', async () => {
    await reachTrialStep('scoreChart');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.scoreChartTitle);

    await userEvent.press(screen.getByRole('button', { name: fr.tour.quitA11y }));
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined());
    expect(testApp().store.getState().games).toEqual([]);
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('is quit by Android’s back button as by its link', async () => {
    await reachTrialStep('scoreTable');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.scoreTableTitle);

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();
    await waitFor(() => expect(testApp().store.getState().games).toEqual([]));
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('is quit by the escape gesture of its layer as by its link', async () => {
    await reachTrialStep('scoreTable');
    await renderApp(<TourOverBoard />);
    const layer = modalOf(await titleOf(fr.tour.scoreTableTitle));

    await act(async () => (layer.props.onAccessibilityEscape as () => void)());

    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();
    await waitFor(() => expect(testApp().store.getState().games).toEqual([]));
  });

  it('holds the board under a full veil, the trial game still there, until the home is back', async () => {
    await reachTrialStep('scoreTable');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.scoreTableTitle);

    await userEvent.press(screen.getByRole('button', { name: fr.tour.quitA11y }));

    expect(modalLayers(screen)).toHaveLength(1);
    expect(screen.queryByRole('header', { name: fr.tour.scoreTableTitle })).toBeNull();
    expect(testApp().store.getState().games).toHaveLength(1);
    expect(testApp().errorLog.entries).toEqual([]);
  });

  it('ends where it is and logs it when the home never comes back', async () => {
    await reachTrialStep('scoreTable');
    await renderApp(<TourOverBoard />);
    await titleOf(fr.tour.scoreTableTitle);
    jest.useFakeTimers();

    await act(async () => (modalOf(screen.getByRole('header', { name: fr.tour.scoreTableTitle })).props.onAccessibilityEscape as () => void)());
    await act(async () => jest.advanceTimersByTimeAsync(DEPARTURE_CAP_MS));

    expect(testApp().store.getState().tour).toBeUndefined();
    expect(testApp().store.getState().games).toEqual([]);
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('home never came back')]);
  });

  it('quits and logs it when its step’s screen never comes, once the trial game is made', async () => {
    await reachTrialStep('scoreTable', ['(tabs)']);

    await renderApp(<TourOverBoard />);

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined(), { timeout: 3000 });
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('never got its screen')]);
  });

  it('does not count the frames of its wait while the trial game is still being made, which the board cannot show before', async () => {
    jest.useFakeTimers();
    const steps = tourStepsFor({ hasRunningGame: false });
    testApp()
      .store.getState()
      .setTour({ steps, index: steps.indexOf('scoreTable'), gameName: fr.newGame.quickName });
    setSegments(['(tabs)']);
    await renderApp(<TourHost isLaunched />);

    // Frame after frame, a promise between each: the wait that gives up after about a second of them.
    await act(async () => jest.advanceTimersByTimeAsync(3000));

    expect(stepOfTour()).toBe('scoreTable');
    expect(testApp().errorLog.entries).toEqual([]);
    expect(modalLayers(screen)).toHaveLength(1);
  });

  it('quits and logs it when the trial game is still not made after TRIAL_CAP_MS, rather than hold the screen on a veil with no way out', async () => {
    jest.useFakeTimers();
    const steps = tourStepsFor({ hasRunningGame: false });
    testApp()
      .store.getState()
      .setTour({ steps, index: steps.indexOf('scoreTable'), gameName: fr.newGame.quickName });
    setSegments(['(tabs)']);
    await renderApp(<TourHost isLaunched />);

    await act(async () => jest.advanceTimersByTimeAsync(TRIAL_CAP_MS - 1));
    expect(stepOfTour()).toBe('scoreTable');
    await act(async () => jest.advanceTimersByTimeAsync(1));

    expect(testApp().store.getState().tour).toBeUndefined();
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('not made')]);
  });
});

describe('the tour on the end screen of the trial game', () => {
  async function reachResult(): Promise<GameId> {
    const gameId = await reachTrialStep('lastRound');
    await enterLastRound(gameId);
    setSegments(END);
    return gameId;
  }

  it('describes the ranking, which shows the players of the trial game, over the end screen', async () => {
    await reachResult();

    await renderApp(<TourOverEnd />);

    expect(await titleOf(fr.tour.resultTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.steps.result)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.next })).toBeOnTheScreen();
  });

  it('scrolls the ranking into sight in the page of the podium, whose lines the footer would hide', async () => {
    await reachResult();
    // The page shows from y 150 to 650 and the ranking runs from 600 to 1000, under the footer; the page's content starts at y 40.
    jest.mocked(View.prototype.measureInWindow).mockImplementation(function (this: MeasuredView, callback: MeasureCallback) {
      if (this.props?.accessibilityViewIsModal) callback(0, 0, 360, 740);
      else if (this.props?.nestedScrollEnabled) callback(0, 150, 360, 500);
      else callback(20, 600, 320, 400);
    });
    jest.mocked(ScrollView.prototype.getInnerViewRef).mockReturnValue(measurableAt({ x: 0, y: 40, width: 360, height: 1500 }));
    jest.mocked(ScrollView.prototype.scrollTo).mockClear();

    await renderApp(<TourOverEnd />);
    await titleOf(fr.tour.resultTitle);

    expect(ScrollView.prototype.scrollTo).toHaveBeenCalledWith({ y: 460, animated: false });
  });

  it('asks on its last bubble whether to keep the user’s player, quoting the names it gave', async () => {
    await reachResult();
    await renderApp(<TourOverEnd />);
    await titleOf(fr.tour.resultTitle);

    await press(fr.tour.next);

    expect(await titleOf(fr.tour.allDoneTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.steps.allDone('Alice', 'Bob', 'Eve', 'Zoe'))).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.keepButton('Zoe') })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.dropButton('Zoe') })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.tour.quitA11y })).toBeNull();
  });

  async function reachChoice(): Promise<void> {
    await reachResult();
    await renderApp(<TourOverEnd />);
    await titleOf(fr.tour.resultTitle);
    await press(fr.tour.next);
    await titleOf(fr.tour.allDoneTitle);
  }

  it('keeps the user’s player, goes back to the home and deletes the trial game there', async () => {
    await reachChoice();

    await press(fr.tour.keepButton('Zoe'));
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined());
    expect(testApp().store.getState().games).toEqual([]);
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('deletes the user’s player with the trial game when it is not kept', async () => {
    await reachChoice();

    await press(fr.tour.dropButton('Zoe'));
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();

    await waitFor(() => expect(playerNames()).toEqual([]));
    expect(testApp().store.getState().games).toEqual([]);
  });

  it('keeps the end screen and its game under a full veil until the home is back, so the game never shows gone', async () => {
    await reachChoice();

    await press(fr.tour.dropButton('Zoe'));

    expect(modalLayers(screen)).toHaveLength(1);
    expect(testApp().store.getState().games).toHaveLength(1);
    expect(playerNames()).toContain('Zoe');
  });

  it('still deletes the player when Back is pressed while leaving', async () => {
    await reachChoice();
    await press(fr.tour.dropButton('Zoe'));

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();
    await waitFor(() => expect(playerNames()).toEqual([]));
  });

  it('keeps the user’s player when the last bubble is left by Back', async () => {
    await reachChoice();

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
    await arriveHome();
    await waitFor(() => expect(testApp().store.getState().games).toEqual([]));
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('keeps the user’s player when the last bubble is left by the escape gesture of its layer', async () => {
    await reachChoice();
    const layer = modalOf(screen.getByRole('header', { name: fr.tour.allDoneTitle }));

    await act(async () => (layer.props.onAccessibilityEscape as () => void)());
    await arriveHome();

    await waitFor(() => expect(testApp().store.getState().games).toEqual([]));
    expect(playerNames()).toEqual(['Zoe']);
  });

  it('points at the ranking at the largest text size too, where the podium is not drawn', async () => {
    atLargestText();
    await reachResult();

    await renderApp(<TourOverEnd />);

    expect(await titleOf(fr.tour.resultTitle)).toBeOnTheScreen();
  });
});
