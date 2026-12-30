import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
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
import { installBackButton } from '@/test/backButton';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams, setSegments } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const BOARD = ['game', '[id]'];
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

  async function reachChoice(): Promise<void> {
    await reachResult();
    await renderApp(<TourOverEnd />);
    await titleOf(fr.tour.resultTitle);
    await press(fr.tour.next);
    await titleOf(fr.tour.allDoneTitle);
  }

  it('still deletes the player when Back is pressed while leaving', async () => {
    await reachChoice();
    await press(fr.tour.dropButton('Zoe'));

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
    expect(router.dismissAll).toHaveBeenCalledTimes(1);
    await arriveHome();
    await waitFor(() => expect(playerNames()).toEqual([]));
  });
});
