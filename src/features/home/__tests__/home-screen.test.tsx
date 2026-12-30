import { beforeEach, describe, expect, it } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import HomeScreen from '@/features/home/screens/HomeScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { heardAnnouncements, openDialogs } from '@/test/a11y';
import { renderInTheme } from '@/test/renderInTheme';
import { firstOf, required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { SPACE } from '@/theme/scale';

async function withGames() {
  const { services } = testApp();
  const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
  const done = await services.games.start({ templateId: null, name: 'Skyjo', rules: QUICK_RULES, participants: guests });
  const [skyjoAna, skyjoBen] = firstOf(done.participants, 2, 'seats');
  await services.games.submitRound(done.id, { [skyjoAna.id]: 30, [skyjoBen.id]: 10 });
  await services.games.finish(done.id);
  const running = await services.games.start({ templateId: null, name: 'Uno', rules: { ...QUICK_RULES, targetScore: 500 }, participants: guests });
  const [unoAna, unoBen] = firstOf(running.participants, 2, 'seats');
  await services.games.submitRound(running.id, { [unoAna.id]: 120, [unoBen.id]: 40 });
  await services.games.submitRound(running.id, { [unoAna.id]: 0, [unoBen.id]: 10 });
  return running;
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('home with a game in progress', () => {
  const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));

  it('shows no round badge while no round is played', async () => {
    await testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants: guests });

    await renderInTheme('classic', <HomeScreen />);

    const anyRoundBadge = new RegExp(`^${fr.roundWords.round.tick(0).replace('0', '\\d+')}$`);
    expect(screen.queryByText(anyRoundBadge)).not.toBeOnTheScreen();
  });
});

describe('home buttons', () => {
  it.each([
    [fr.home.fromGame, '/games/choose'],
    [fr.home.quick, '/game/new'],
  ])('the %s tile opens %s', async (name, path) => {
    await renderInTheme('classic', <HomeScreen />);

    await userEvent.press(screen.getByRole('button', { name }));

    expect(router.push).toHaveBeenCalledWith(path);
  });

  it('opens the setup of a rematch from the button of a recent game', async () => {
    await withGames();
    const finished = required(
      testApp()
        .store.getState()
        .games.find((g) => g.status === 'finished'),
      'the finished game'
    );
    await renderInTheme('classic', <HomeScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.home.replayA11y('Skyjo', 'Ana et Ben') }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/new', params: { rematch: finished.id } });
  });

  it('opens the results of a recent game from its row', async () => {
    await withGames();
    const finished = required(
      testApp()
        .store.getState()
        .games.find((g) => g.status === 'finished'),
      'the finished game'
    );
    await renderInTheme('classic', <HomeScreen />);

    await userEvent.press(screen.getByRole('button', { name: /Ana gagne avec 30/ }));

    expect(router.push).toHaveBeenCalledWith(`/game/${finished.id}/end`);
  });
});

describe('home', () => {
  it('shows the game in progress and the last results, and opens the game', async () => {
    const running = await withGames();
    await renderInTheme('classic', <HomeScreen />);

    expect(screen.getByText('T2')).toBeOnTheScreen();
    expect(screen.getByText('Uno')).toBeOnTheScreen();
    expect(screen.getByText(fr.home.recent)).toBeOnTheScreen();
    expect(screen.getByText('Skyjo')).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: /Uno/ }));
    expect(router.push).toHaveBeenCalledWith(`/game/${running.id}`);
  });

  it('says a finished game without a round has none, rather than a tie', async () => {
    const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
    const { games } = testApp().services;
    await games.finish((await games.start({ templateId: null, name: 'Skyjo', rules: QUICK_RULES, participants: guests })).id);
    await renderInTheme('classic', <HomeScreen />);

    expect(screen.getByText(fr.roundWords.round.none)).toBeOnTheScreen();
  });

  it('heads the page with its title on one line, over two square start tiles side by side that name only their action', async () => {
    await renderInTheme('classic', <HomeScreen />);

    const fromGame = screen.getByRole('button', { name: fr.home.fromGame });
    const quick = screen.getByRole('button', { name: fr.home.quick });

    expect(screen.getByRole('header', { name: fr.home.title }).props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
    // Both tiles are children of one row that never wraps; they stack only at the largest text size.
    expect(fromGame.parent).toBe(quick.parent);
    expect(StyleSheet.flatten(fromGame.parent?.props.style)).toMatchObject({ flexDirection: 'row' });
    expect(StyleSheet.flatten(fromGame.parent?.props.style).flexWrap).toBeUndefined();
    expect(
      within(fromGame)
        .getAllByText(/./)
        .map((text) => String(text.props.children))
    ).toEqual([fr.home.fromGameBreak]);
    expect(
      within(quick)
        .getAllByText(/./)
        .map((text) => String(text.props.children))
    ).toEqual([fr.home.quickBreak]);
  });
});

interface HeaderWidthsPt {
  readonly row: number;
  readonly logo: number;
  readonly wordedSettings: number;
}

/** Lays out the header's parts at these widths, as a phone does after the first render; Jest never does. */
async function layOutHeader({ row, logo, wordedSettings }: Readonly<HeaderWidthsPt>): Promise<void> {
  const parts = { 'home-header': row, 'home-logo': logo, 'home-settings-copy': wordedSettings };
  for (const [testID, width] of Object.entries(parts)) {
    // The copies are hidden from screen readers, which hides them from queries too.
    await fireEvent(screen.getByTestId(testID, { includeHiddenElements: true }), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width, height: 44 } },
    });
  }
}

describe('home header', () => {
  const parts = { logo: 160, wordedSettings: 64 };
  // The row that holds the logo, 8 dp of clearance and the settings word, and no more.
  const wordRow = parts.logo + SPACE.sm + parts.wordedSettings;
  const header = (): ReturnType<typeof screen.getByTestId> => screen.getByTestId('home-header');

  it('brings the word back once a smaller text size lets it fit', async () => {
    await renderInTheme('classic', <HomeScreen />);
    await layOutHeader({ ...parts, row: wordRow - 1 });

    await layOutHeader({ ...parts, row: wordRow });

    expect(screen.getByText(fr.home.settings)).toBeOnTheScreen();
  });

  it('draws the gear alone before the header is laid out', async () => {
    await renderInTheme('classic', <HomeScreen />);

    expect(screen.queryByText(fr.home.settings)).not.toBeOnTheScreen();
    expect(within(header()).getAllByRole('button')).toHaveLength(1);
  });
});

describe('unreadable records', () => {
  it('tells in the screen, not in a dialog, that damaged records were left out, said as it appears', async () => {
    const said = heardAnnouncements();
    testApp().store.getState().setUnreadableRecords(2);
    await renderInTheme('classic', <HomeScreen />);

    const notice = await screen.findByRole('alert', { name: `${fr.errorLog.unreadableTitle}. ${fr.errorLog.unreadable(2)}` });
    expect(within(notice).getByText(fr.errorLog.unreadableTitle)).toBeOnTheScreen();
    expect(said).toContain(`${fr.errorLog.unreadableTitle}. ${fr.errorLog.unreadable(2)}`);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('keeps telling it until the user closes it, as the loss is theirs to take in', async () => {
    testApp().store.getState().setUnreadableRecords(2);
    await renderInTheme('classic', <HomeScreen />);
    await screen.findByRole('alert');

    expect(testApp().store.getState().unreadableRecords).toBe(2);
    await userEvent.press(screen.getByRole('button', { name: fr.common.ok }));

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
    expect(testApp().store.getState().unreadableRecords).toBe(0);
  });

  it('stays silent when nothing was left out', async () => {
    await renderInTheme('classic', <HomeScreen />);

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });
});

describe('replay', () => {
  it('opens the setup of the last game again from its card, above the button of its row', async () => {
    const running = await withGames();
    await testApp().services.games.delete(running.id);
    const [finished] = firstOf(testApp().store.getState().games, 1, 'games');
    await renderInTheme('classic', <HomeScreen />);

    const [card] = firstOf(screen.getAllByRole('button', { name: fr.home.replayA11y('Skyjo', 'Ana et Ben') }), 2, 'replay buttons');
    await userEvent.press(card);

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/new', params: { rematch: finished.id } });
  });
});

describe('the answer about what the app may send', () => {
  const note = { name: `${fr.telemetry.notedTitle}. ${fr.telemetry.notedMessage}` };

  it('is noted on the home once given, until the user closes the note', async () => {
    testApp().store.getState().setConsentNoted(true);
    await renderInTheme('classic', <HomeScreen />);
    expect(screen.getByRole('text', note)).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: fr.common.ok }));

    expect(screen.queryByRole('text', note)).not.toBeOnTheScreen();
  });

  it('is not noted before it is given', async () => {
    await renderInTheme('classic', <HomeScreen />);

    expect(screen.queryByRole('text', note)).not.toBeOnTheScreen();
  });
});
