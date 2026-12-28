import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { ErrorBoundary } from '@/app/_layout';
import { NewerDatabaseError } from '@/domain/errors';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { modalOf } from '@/test/a11y';
import type { HostElement } from '@/test/hostElements';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { classic } from '@/theme/themes';
import { resetApp, resetAppBeforeStart, testApp } from '@/test/testApp';
import { PLAYER_STEP_INDEX, TOUR_STEP_COUNT } from '@/test/tourOverHome';

/** How many times the app told the native splash screen to hide: the launch screen and the root layout both call `hide`. */
let mockRootSplashHides = 0;

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: () => Promise.resolve(true),
  hide: () => {
    mockRootSplashHides += 1;
  },
}));

// The app's real routes, root layout and tabs included, over the test app: its store, services and
// settings stand in for those the composition root builds on the phone.
jest.unmock('expo-router');
jest.mock('@/composition', () => {
  const { testApp: current } = jest.requireActual<typeof import('@/test/testApp')>('@/test/testApp');
  const { localeStoreOf } = jest.requireActual<typeof import('@/test/localeStoreOf')>('@/test/localeStoreOf');
  const { storedThemePreference } = jest.requireActual<typeof import('@/theme/themePreference')>('@/theme/themePreference');

  return {
    get store() {
      return current().store;
    },
    get services() {
      return current().services;
    },
    get localeStore() {
      return localeStoreOf(current());
    },
    get themePreference() {
      return storedThemePreference(current().storage);
    },
  };
});

/**
 * renderRouter loads every route of src/app on its first render, the heaviest render of the suite:
 * on a loaded machine it passed the default 15 s.
 */
const ROUTER_TIMEOUT_MS = 60_000;

/** In Jest no frame displays, so the launch screen stays up until its 4 s first-frame cap: this waits for what shows after it, with 1 s over. */
const LAUNCH_SCREEN_TIMEOUT_MS = 5_000;

beforeEach(() => {
  resetApp();
  mockRootSplashHides = 0;
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  stopMeasuringViews();
});

/** How the native screen holding `element` is presented, undefined outside every screen. */
function presentationOf(element: HostElement): unknown {
  for (let node: HostElement | null = element; node; node = node.parent) {
    if (node.props.stackPresentation !== undefined) return node.props.stackPresentation;
  }
  return undefined;
}

describe('root layout', () => {
  it(
    'loads the data, then opens on the home tab and logs the screen errors happen on',
    async () => {
      resetAppBeforeStart();
      // The launch screen's 4 s first-frame cap also hides the splash: on the fake clock it never fires on its own.
      jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
      const warnings: string[] = [];
      jest.spyOn(console, 'warn').mockImplementation((message: unknown) => void warnings.push(String(message)));
      await renderRouter('src/app', { initialUrl: '/' });

      expect(await screen.findByRole('tab', { name: fr.tabs.players })).toBeOnTheScreen();
      // The launch screen hides the native splash once its first frame shows; nothing has displayed in Jest.
      expect(mockRootSplashHides).toBe(0);
      await userEvent.press(screen.getByRole('tab', { name: fr.tabs.players }));
      testApp().services.errors.record(new Error('boom'));

      await waitFor(() => expect(testApp().errorLog.entries.at(-1)?.screen).toBe('/(tabs)/players'));
      // A Stack.Screen naming no file of src/app is reported as extraneous.
      expect(warnings.filter((w) => /extraneous|No route named/.test(w))).toEqual([]);
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'opens the round entry as a page on iOS, not as a form sheet',
    async () => {
      const app = resetApp();
      const game = await app.services.games.start({
        templateId: null,
        name: 'Skyjo',
        rules: QUICK_RULES,
        participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
      });

      await renderRouter('src/app', { initialUrl: '/' });
      await screen.findByRole('tab', { name: fr.tabs.players });
      // Pushed over the home: the first screen of a stack is always a page.
      await act(async () => router.push({ pathname: '/game/[id]/round', params: { id: game.id } }));

      await screen.findByRole('button', { name: fr.common.cancel }, { timeout: LAUNCH_SCREEN_TIMEOUT_MS });
      const presented = screen.container.queryAll((node) => node.props.stackPresentation !== undefined);
      expect(presented.at(-1)?.props.stackPresentation).toBe('push');
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'asks a sheet’s question from the sheet, as iOS shows none from the screens it covers',
    async () => {
      const { services } = resetApp();
      const game = await services.games.start({
        templateId: null,
        name: 'Ping-pong',
        rules: { ...QUICK_RULES, calculator: 'pingPong' },
        participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
      });
      await renderRouter('src/app', { initialUrl: '/' });
      await screen.findByRole('tab', { name: fr.tabs.players });
      await act(async () => router.push({ pathname: '/game/[id]/ping-pong', params: { id: game.id } }));

      await userEvent.press(await screen.findByRole('button', { name: /Point.*Ana|Ana.*Point/i }, { timeout: LAUNCH_SCREEN_TIMEOUT_MS }));
      await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));

      expect(presentationOf(await screen.findByText(fr.match.stopTitle))).toBe('formSheet');
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'offers to try again when the data cannot be loaded, and opens once it can',
    async () => {
      const app = resetAppBeforeStart();
      const openDatabase = app.db.openDatabase;
      app.db.openDatabase = () => Promise.reject(new Error('disk full'));
      await renderRouter('src/app', { initialUrl: '/' });

      expect(await screen.findByText(fr.errors.dbFailed)).toBeOnTheScreen();
      expect(screen.queryByText(fr.errors.dbNewerVersion)).toBeNull();
      // No launch screen follows the fallback screen, so the root hides the native splash itself.
      expect(mockRootSplashHides).toBe(1);
      app.db.openDatabase = openDatabase;
      await userEvent.press(screen.getByRole('button', { name: fr.errorLog.retry }));

      expect(await screen.findByRole('tab', { name: fr.tabs.players })).toBeOnTheScreen();
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'asks for an update when the data come from a newer version of the app',
    async () => {
      const app = resetAppBeforeStart();
      app.db.openDatabase = () => Promise.reject(new NewerDatabaseError(5, 4));

      await renderRouter('src/app', { initialUrl: '/' });

      expect(await screen.findByText(fr.errors.dbNewerVersion)).toBeOnTheScreen();
      expect(screen.queryByText(fr.errors.dbFailed)).toBeNull();
      expect(screen.getByRole('button', { name: fr.errorLog.retry })).toBeOnTheScreen();
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'offers the guided tour on the home once the launch screen has gone, and starts it on an acceptance',
    async () => {
      resetAppBeforeStart({ tourOffered: false });
      measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
      await renderRouter('src/app', { initialUrl: '/' });

      await userEvent.press(await screen.findByRole('button', { name: fr.tour.offerAccept }, { timeout: LAUNCH_SCREEN_TIMEOUT_MS }));

      expect(await screen.findByRole('header', { name: fr.home.settings })).toBeOnTheScreen();
      expect(screen.getByText(fr.tour.counter(1, TOUR_STEP_COUNT))).toBeOnTheScreen();
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'restarts the guided tour from the help of the settings, back on the home',
    async () => {
      measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
      await renderRouter('src/app', { initialUrl: '/' });
      await userEvent.press(await screen.findByRole('button', { name: fr.home.settings }));

      await userEvent.press(await screen.findByText(fr.feedback.tour));

      expect(await screen.findByText(fr.tour.counter(1, TOUR_STEP_COUNT))).toBeOnTheScreen();
      expect(screen.queryByText(fr.settings.appearance)).toBeNull();
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'opens the player sheet from the guided tour with no layer over it, and shows the bubble again once the sheet is closed',
    async () => {
      measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
      await renderRouter('src/app', { initialUrl: '/' });
      await screen.findByRole('tab', { name: fr.tabs.players });
      await act(async () => testApp().services.tour.start(fr.newGame.quickName));
      for (let step = 0; step < PLAYER_STEP_INDEX; step++) await userEvent.press(await screen.findByRole('button', { name: fr.tour.next }));

      await userEvent.press(await screen.findByRole('button', { name: fr.tour.playerButton }));

      expect(await screen.findByRole('header', { name: fr.playerEdit.newTitle })).toBeOnTheScreen();
      expect(screen.queryByRole('header', { name: fr.tour.playerTitle })).toBeNull();
      await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));
      expect(await screen.findByRole('header', { name: fr.tour.playerTitle })).toBeOnTheScreen();
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'plays the trial game of the guided tour from its board to its end, the user entering the last round, and leaves only the user’s player',
    async () => {
      measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
      await renderRouter('src/app', { initialUrl: '/' });
      await screen.findByRole('tab', { name: fr.tabs.players });
      await act(async () => testApp().services.tour.start(fr.newGame.quickName));
      for (let step = 0; step < PLAYER_STEP_INDEX; step++) await userEvent.press(await screen.findByRole('button', { name: fr.tour.next }));
      await userEvent.press(await screen.findByRole('button', { name: fr.tour.playerButton }));

      // The sheet closes as the trial game opens over the home: the board is left on top, not the sheet.
      await fireEvent.changeText(await screen.findByPlaceholderText(fr.playerEdit.name), 'Zoe');
      await userEvent.press(screen.getByRole('button', { name: fr.playerEdit.addButton }));
      expect(await screen.findByRole('header', { name: fr.tour.scoreTableTitle })).toBeOnTheScreen();
      expect(screen.queryByRole('header', { name: fr.playerEdit.newTitle })).toBeNull();
      await userEvent.press(screen.getByRole('button', { name: fr.tour.next }));
      expect(await screen.findByRole('header', { name: fr.tour.scoreChartTitle })).toBeOnTheScreen();
      await userEvent.press(screen.getByRole('button', { name: fr.tour.next }));
      await screen.findByRole('header', { name: fr.tour.lastRoundTitle });
      await userEvent.press(screen.getByRole('button', { name: fr.tour.lastRoundButton }));

      // The round sheet is the user's, with no layer over it.
      for (const name of ['Zoe', 'Alice', 'Bob', 'Eve']) await fireEvent.changeText(await screen.findByLabelText(fr.round.scoreA11y(name)), '40');
      expect(screen.queryByRole('header', { name: fr.tour.lastRoundTitle })).toBeNull();
      // This round ends the game: its button says so, and asks once more, in a dialog the layer does not hold.
      await userEvent.press(screen.getByRole('button', { name: fr.round.validateAndEnd }));
      await userEvent.press(within(modalOf(await screen.findByText(fr.game.finishTitle))).getByRole('button', { name: fr.round.validateAndEnd }));

      expect(await screen.findByRole('header', { name: fr.tour.resultTitle })).toBeOnTheScreen();
      await userEvent.press(screen.getByRole('button', { name: fr.tour.next }));
      await userEvent.press(await screen.findByRole('button', { name: fr.tour.keepButton('Zoe') }));

      expect(await screen.findByRole('tab', { name: fr.tabs.players })).toBeOnTheScreen();
      await waitFor(() => expect(testApp().store.getState().games).toEqual([]));
      expect(testApp().store.getState().tour).toBeUndefined();
      expect(
        testApp()
          .store.getState()
          .players.map((player) => player.name)
      ).toEqual(['Zoe']);
    },
    ROUTER_TIMEOUT_MS
  );

  it(
    'leaves the same space under the buttons of a footer on a tab as above them, the tab bar clearing the home indicator',
    async () => {
      await testApp().services.games.start({
        templateId: null,
        name: 'Skyjo',
        rules: QUICK_RULES,
        participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
      });
      await renderRouter('src/app', { initialUrl: '/history' });

      await userEvent.longPress(await screen.findByRole('button', { name: /^Skyjo,/ }));

      await screen.findByRole('button', { name: fr.common.cancel });
      expect(barPaddingBottom(fr.common.cancel)).toBe(classic.space.lg);
    },
    ROUTER_TIMEOUT_MS
  );
});

describe('root layout error boundary', () => {
  it('shows the crash screen with no provider above it, logs the crash and retries on its button', async () => {
    const crash = new Error('boom');
    const retry = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);

    await render(<ErrorBoundary error={crash} retry={retry} />);

    expect(screen.getByText(fr.errorLog.crashTitle)).toBeOnTheScreen();
    // The crash may come before the first screen, with the native splash screen still over the app.
    expect(mockRootSplashHides).toBe(1);
    expect(testApp().errorLog.entries).toEqual([expect.objectContaining({ kind: 'render', error: crash })]);
    await userEvent.press(screen.getByRole('button', { name: fr.errorLog.retry }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
