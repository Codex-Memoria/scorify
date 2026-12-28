import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import type { TestInstance } from 'test-renderer';
import { QUICK_RULES } from '@/domain/game/scoring';
import { ScreensUnderTour } from '@/features/tour/components/ScreensUnderTour';
import { CUTOUT_TAP_ID } from '@/features/tour/components/TourVeil';
import fr from '@/i18n/fr';
import { OFFERED_GAMES } from '@/catalog/list';
import { modalLayers, modalOf } from '@/test/a11y';
import { installBackButton } from '@/test/backButton';
import { styleOf } from '@/test/hostElements';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, router, setSegments } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { PLAYER_STEP_INDEX, startTour, titleOf, TOUR_STEP_COUNT, TourOverHome } from '@/test/tourOverHome';
import { Body } from '@/ui/typography/Body';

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
  it('goes through the home and then the tabs, each bubble named by what it points at, as far as the player', async () => {
    await renderApp(<TourOverHome />);
    await startTour();

    await walkTour([...HOME_TITLES, fr.tour.playerTitle]);

    expect(testApp().store.getState().tour?.index).toBe(PLAYER_STEP_INDEX);
  });

  it('counts its steps, and gives the games of its start tile from the catalogue', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    expect(await screen.findByText(fr.tour.counter(1, TOUR_STEP_COUNT))).toBeOnTheScreen();

    await pressNext();

    expect(await titleOf(fr.home.fromGame)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.steps.fromGame(OFFERED_GAMES.length))).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.counter(2, TOUR_STEP_COUNT))).toBeOnTheScreen();
  });

  it('points at the game in progress between the start tiles and the tabs, only when the home shows one', async () => {
    const participants = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
    await testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants });
    await renderApp(<TourOverHome />);
    await startTour();

    const titles = [
      fr.home.settings,
      fr.home.fromGame,
      fr.home.quick,
      fr.home.running,
      fr.tabs.players,
      fr.tabs.games,
      fr.tabs.history,
      fr.tour.playerTitle,
    ];

    await walkTour(titles);

    expect(testApp().store.getState().tour?.index).toBe(titles.length - 1);
  });

  it('covers the whole window with a layer that takes the touches while the next target has no size', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);
    // The next target has no size yet, as on the phone during the few frames a measure takes.
    measureViewsAt({ x: 20, y: 100, width: 100, height: 50 }, { emptyMeasures: 10 });

    await pressNext();

    const layer = layerOf();
    expect(styleOf(layer)).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
    expect(layer.props.pointerEvents ?? 'auto').toBe('auto');
  });

  it('covers its cut-out with a view under a gesture detector, hidden from TalkBack, so no gesture of the screen under it answers', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    // A view that has no gesture of its own lets react-native-gesture-handler pass the touch on to the screen under it.
    const guard = screen.getByTestId('tour-cutout-guard', { includeHiddenElements: true });

    expect(styleOf(guard)).toMatchObject({ position: 'absolute', left: 12, top: 92, width: 116, height: 66 });
    expect(guard.props['aria-hidden']).toBe(true);
    // The tap detector is what holds the touch: the view alone, with no gesture of its own, would let it through.
    expect(getByGestureTestId(CUTOUT_TAP_ID)).toBeDefined();
  });

  it('shows its bubble once the target can be measured, a few frames after the home is back from the settings', async () => {
    // Android lays the home out again only at the end of the pop: until then it measures as an empty rectangle.
    measureViewsAt({ x: 20, y: 100, width: 100, height: 50 }, { emptyMeasures: 3 });
    await renderApp(<TourOverHome />);

    await startTour();

    expect(await titleOf(fr.home.settings)).toBeOnTheScreen();
  });

  it('quits and logs it when its target never gets a size, rather than hold the screen under a layer that shows nothing', async () => {
    measureViewsAt({ x: 0, y: 0, width: 0, height: 0 });
    await renderApp(<TourOverHome />);

    await startTour();

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined(), { timeout: 3000 });
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('settings')]);
  });

  it('quits from its link and leaves no game to clean up', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    await userEvent.press(screen.getByRole('button', { name: fr.tour.quitA11y }));

    expect(screen.queryByRole('header', { name: fr.home.settings })).toBeNull();
    expect(testApp().store.getState().tour).toBeUndefined();
    // On the home there is no game to leave behind.
    expect(router.dismissAll).not.toHaveBeenCalled();
  });

  it('offers a link to quit on the player’s bubble, whose button opens a screen instead of going on', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await walkTour([...HOME_TITLES, fr.tour.playerTitle]);

    expect(screen.getByRole('button', { name: fr.tour.quitA11y })).toBeOnTheScreen();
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

  it('offers no link to quit on the lone bubble of a refusal, whose button ends it', async () => {
    await renderApp(<TourOverHome />);
    await act(async () => testApp().services.tour.decline());
    await titleOf(fr.tour.declinedTitle);

    expect(screen.queryByRole('button', { name: fr.tour.quitA11y })).toBeNull();
    expect(screen.getByRole('button', { name: fr.common.ok })).toBeOnTheScreen();
  });

  it('is quit by Android’s back button, which then leaves the screen where it is', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    const taken = act(() => backButton.press());

    expect(await taken).toBe(true);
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

  it('quits and logs it when its step’s screen never comes back, rather than hold another screen dimmed', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await titleOf(fr.home.settings);

    await act(async () => setSegments(['settings']));

    await waitFor(() => expect(testApp().store.getState().tour).toBeUndefined(), { timeout: 3000 });
    expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual([expect.stringContaining('never got its screen')]);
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

  it('shows nothing until its target has a place in the window', async () => {
    measureViewsAt({ x: 0, y: 0, width: 0, height: 0 });
    await renderApp(<TourOverHome />);

    await startTour();

    expect(screen.queryByRole('header', { name: fr.home.settings })).toBeNull();
  });

  it('holds the screen under another screen, its bubble shown once the home is back', async () => {
    setSegments(['settings']);
    await renderApp(<TourOverHome />);
    await startTour();
    expect(screen.queryByRole('header', { name: fr.home.settings })).toBeNull();
    expect(layerOf()).toBeDefined();

    await act(async () => setSegments(HOME));

    expect(await titleOf(fr.home.settings)).toBeOnTheScreen();
    expect(testApp().errorLog.entries).toEqual([]);
  });
});

describe('the step that has the player created', () => {
  /** The home with the tour at the player's bubble, and the screens the tour runs over, as the root layout stacks them. */
  async function reachPlayerStep(): Promise<void> {
    await renderApp(
      <>
        <ScreensUnderTour>
          <Body>Under</Body>
        </ScreensUnderTour>
        <TourOverHome />
      </>
    );
    await startTour();
    await walkTour(HOME_TITLES);
    await pressNext();
    await titleOf(fr.tour.playerTitle);
  }

  const pressCreatePlayer = async (): Promise<void> => userEvent.press(screen.getByRole('button', { name: fr.tour.playerButton }));
  /** Saves the player as the sheet does, which knows nothing of the tour. */
  const savePlayer = (): Promise<void> => act(async () => void (await testApp().services.players.save({ name: 'Zoe', avatar: 'superhero' })));
  const showSheet = (): Promise<void> => act(async () => setSegments(SHEET));

  it('describes the player to create, and has a button of its own where the others have « Next »', async () => {
    await reachPlayerStep();

    expect(screen.getByText(fr.tour.steps.createPlayer)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.counter(PLAYER_STEP_INDEX + 1, TOUR_STEP_COUNT))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.tour.next })).toBeNull();
  });

  it('opens the player sheet from its button, once however many times it is pressed', async () => {
    await reachPlayerStep();

    await userEvent.press(screen.getByRole('button', { name: fr.tour.playerButton }));
    await userEvent.press(screen.getByRole('button', { name: fr.tour.playerButton }));

    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith('/players/edit');
    expect(testApp().store.getState().tour?.index).toBe(PLAYER_STEP_INDEX);
  });

  it('leaves the sheet free of its layer, and the screens reachable by a screen reader', async () => {
    await reachPlayerStep();
    expect(hiddenFromTalkBack(under())).toBe(true);
    await pressCreatePlayer();

    await showSheet();

    expect(modalLayers(screen)).toHaveLength(0);
    expect(hiddenFromTalkBack(under())).toBe(false);
  });

  it('leaves Android’s back button to the sheet, which no tour handler takes, and the tour where it was', async () => {
    await reachPlayerStep();
    await pressCreatePlayer();
    await showSheet();

    const taken = act(() => backButton.press());

    expect(await taken).toBe(false);
    expect(testApp().store.getState().tour?.index).toBe(PLAYER_STEP_INDEX);
  });

  it('shows its bubble again when the sheet is closed without a player', async () => {
    await reachPlayerStep();
    await pressCreatePlayer();
    await showSheet();

    await act(async () => setSegments(HOME));

    expect(await titleOf(fr.tour.playerTitle)).toBeOnTheScreen();
    expect(hiddenFromTalkBack(under())).toBe(true);
  });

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

  it('keeps a layer over the sheet while the trial game is made', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    await walkTour(HOME_TITLES);
    await pressNext();
    await pressCreatePlayer();
    await showSheet();

    await savePlayer();

    expect(modalLayers(screen)).toHaveLength(1);
  });
});

describe('the bubble layer for a screen reader', () => {
  it('is modal, and its escape gesture quits the tour', async () => {
    await renderApp(<TourOverHome />);
    await startTour();
    const layer = modalOf(await titleOf(fr.home.settings));

    await act(async () => (layer.props.onAccessibilityEscape as () => void)());

    expect(testApp().store.getState().tour).toBeUndefined();
  });

  it('hides the screens under it from TalkBack while the bubble shows, and only then', async () => {
    await renderApp(
      <ScreensUnderTour>
        <Body>Under</Body>
      </ScreensUnderTour>
    );
    expect(hiddenFromTalkBack(under())).toBe(false);

    await startTour();

    expect(hiddenFromTalkBack(under())).toBe(true);
  });

  it('hides the screens while the tour runs under another screen too, where its layer holds every touch', async () => {
    setSegments(['settings']);
    await renderApp(
      <ScreensUnderTour>
        <Body>Under</Body>
      </ScreensUnderTour>
    );

    await startTour();

    expect(hiddenFromTalkBack(under())).toBe(true);
  });
});

/** The text the tour runs over, which a hidden ancestor leaves out of the default queries. */
const under = (): TestInstance => screen.getByText('Under', { includeHiddenElements: true });

/** Whether an ancestor of `element` hides everything it holds from TalkBack. */
function hiddenFromTalkBack(element: TestInstance): boolean {
  for (let node = element.parent; node; node = node.parent) {
    if (node.props.importantForAccessibility === 'no-hide-descendants') return true;
  }
  return false;
}

/** The tour's layer, which holds the touches while a tour runs over a screen it holds. */
function layerOf(): TestInstance {
  const layer = modalLayers(screen)[0];
  if (!layer) throw new Error('no tour layer on screen');
  return layer;
}
