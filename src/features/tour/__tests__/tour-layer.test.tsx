import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { installBackButton } from '@/test/backButton';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, router, setSegments } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { startTour, titleOf, TourOverHome } from '@/test/tourOverHome';

const HOME = ['(tabs)'];
const SHEET = ['players', 'edit'];
const backButton = installBackButton();

/** The titles of the bubbles from the settings button to the history tab, none of them for a game in progress. */
const HOME_TITLES = [fr.home.settings, fr.home.fromGame, fr.home.quick, fr.tabs.players, fr.tabs.games, fr.tabs.history];

const pressNext = async (): Promise<void> => userEvent.press(screen.getByRole('button', { name: fr.tour.next }));

/** Finds the bubble of each of `titles` in turn, pressing « Suivant » between them: it stops on the last bubble. */
async function walkTour(titles: readonly string[]): Promise<void> {
  for (const [index, title] of titles.entries()) {
    await titleOf(title);
    if (index < titles.length - 1) await pressNext();
  }
}

beforeEach(() => {
  resetApp();
  resetRouter();
  setSegments(HOME);
  measureViewsAt({ x: 20, y: 100, width: 100, height: 50 });
});

afterEach(() => {
  jest.useRealTimers();
  stopMeasuringViews();
  jest.restoreAllMocks();
});

describe('the guided tour', () => {
  it('quits and logs it when its target never gets a size, rather than hold the screen under a layer that shows nothing', async () => {
    measureViewsAt({ x: 0, y: 0, width: 0, height: 0 });
    await renderApp(<TourOverHome />);

    await startTour();

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined(), { timeout: 3000 });
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('settings')]);
  });

  it('ends on the button of a last bubble that opens nothing', async () => {
    await renderApp(<TourOverHome />);
    await act(async () =>
      testApp()
        .store.getState()
        .setTour({ steps: ['games', 'history'], index: 1 })
    );
    await titleOf(fr.tabs.history);

    await userEvent.press(screen.getByRole('button', { name: fr.tour.next }));

    expect(screen.queryByRole('header', { name: fr.tabs.history })).toBeNull();
    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('is quit by Android’s back button over a screen it holds, rather than leave that screen under a dimmed layer', async () => {
    setSegments(['settings']);
    await renderApp(<TourOverHome />);
    await startTour();

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('waits a full second for its step’s screen on a display of 120 frames a second, which 60 frames alone would cut to half of it', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);
    jest.useFakeTimers();
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((callback) => Number(setTimeout(() => callback(performance.now()), 8)));

    await act(async () => setSegments(['settings']));
    await act(async () => jest.advanceTimersByTimeAsync(800));
    expect(testApp().store.getState().tour).toBeDefined();
    await act(async () => jest.advanceTimersByTimeAsync(400));

    expect(testApp().store.getState().tour).toBeUndefined();
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('never got its screen')]);
  });
});

describe('the step that has the player created', () => {
  const pressCreatePlayer = async (): Promise<void> => userEvent.press(screen.getByRole('button', { name: fr.tour.playerButton }));
  /** Saves the player as the sheet does, which knows nothing of the tour. */
  const savePlayer = (): Promise<void> => act(async () => void (await testApp().services.players.save({ name: 'Zoe', avatar: 'superhero' })));
  const showSheet = (): Promise<void> => act(async () => setSegments(SHEET));

  it('opens the trial game’s board once the player is saved', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await walkTour(HOME_TITLES);
    await pressNext();
    await pressCreatePlayer();
    await showSheet();

    await savePlayer();

    const { gameId } = await waitFor(() => required(testApp().store.getState().tour?.trial, 'the trial game'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/game/[id]', params: { id: gameId } });
    // The player sheet, then the board of the trial game.
    expect(router.push).toHaveBeenCalledTimes(2);
    expect(
      testApp()
        .store.getState()
        .players.map((player) => player.name)
    ).toEqual(['Alice', 'Bob', 'Zoe']);
  });
});
