import { avatarPlace } from '@/domain/avatars/avatars';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen, userEvent, within } from '@testing-library/react-native';
import { finishedWithTitle } from '@/features/players/__tests__/finishedWithTitle';
import ProfileScreen from '@/features/players/screens/PlayerProfileScreen';
import type { TitleId } from '@/domain/awards/titleCatalog';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import en from '@/i18n/en';
import { formatsOf } from '@/lib/format';
import { atLargestText } from '@/test/atLargestText';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';

/** Ana wins `count` Skyjo against Ben (one by default), and the profile of `who` opens (Ana's by default): the last game's id is returned. */
async function openProfile(who: 'ana' | 'ben' = 'ana', count = 1) {
  const { services } = testApp();
  const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
  const ben = await services.players.save({ name: 'Ben', avatar: 'alien' });
  let lastId: GameId | undefined;
  for (let i = 0; i < count; i++) {
    const game = await services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: QUICK_RULES,
      participants: [ana, ben].map((p) => ({ playerId: p.id, color: avatarPlace(p.avatar) })),
    });
    const [seatAna, seatBen] = seatIdsOf(game, 2);
    await services.games.submitRound(game.id, { [seatAna]: 30, [seatBen]: 10 });
    await services.games.finish(game.id);
    lastId = game.id;
  }
  setParams({ id: (who === 'ana' ? ana : ben).id });
  await renderApp(<ProfileScreen />);
  return required(lastId, 'a game was played');
}

/** The history rows on screen: one button per finished game, named from its place and game. */
const historyRows = (): HostElement[] => screen.queryAllByRole('button', { name: /^1st: Skyjo/ });

beforeEach(() => {
  resetApp({ phoneLanguages: ['en'] });
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('player profile headline figures', () => {
  it('holds the three figures in one card, in three columns', async () => {
    await openProfile();

    const rows = ['Games', 'Wins', 'Podiums'].map((name) => screen.getByText(name).parent?.parent);
    expect(new Set(rows).size).toBe(1);
    expect(rows[0]).toHaveStyle({ flexDirection: 'row' });
    expect(rows[0]?.children).toHaveLength(3);
    expect(rows[0]?.parent?.children).toHaveLength(1);
  });

  it('sets each label over its figure, centred, on one line that shrinks to fit rather than break a long word (« PODESTPLÄTZE »)', async () => {
    await openProfile();

    const label = screen.getByText('Wins');
    expect(
      within(required(label.parent, 'the column'))
        .getAllByText(/./)
        .map((text) => text.props.children)
    ).toEqual(['Wins', '100%']);
    expect(label.parent).toHaveStyle({ alignItems: 'center' });
    expect(label).toHaveStyle({ textAlign: 'center' });
    expect(label.props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
  });

  it('sets the figures on one line across the card, whatever height a shrunk label keeps', async () => {
    await openProfile();

    expect(screen.getByText('Wins').parent).toHaveStyle({ justifyContent: 'space-between' });
  });

  it('separates the columns by a thin line, not the first one from the card edge', async () => {
    await openProfile();

    const [games, wins, podiums] = ['Games', 'Wins', 'Podiums'].map((name) => StyleSheet.flatten(screen.getByText(name).parent?.props.style));
    expect(games?.borderLeftWidth ?? 0).toBe(0);
    expect(wins?.borderLeftWidth).toBeGreaterThan(0);
    expect(podiums?.borderLeftWidth).toBe(wins?.borderLeftWidth);
  });
});

describe('player profile at large text', () => {
  it('keeps no column divider where the figures stack', async () => {
    atLargestText();
    await openProfile();

    expect(StyleSheet.flatten(screen.getByText('Wins').parent?.props.style)?.borderLeftWidth ?? 0).toBe(0);
  });

  it('lists the headline figures one under the other, each value beside its label, so no word is broken mid-way', async () => {
    atLargestText();
    await openProfile();

    const label = screen.getByText('Wins');
    expect(label.parent).toHaveStyle({ flexDirection: 'row' });
    expect(label.parent?.parent).not.toHaveStyle({ flexDirection: 'row' });
  });

  it('writes the count and win rate of a favourite game under its name, inside its card', async () => {
    atLargestText();
    await openProfile();

    expect(screen.getByText('1 game · 100%').parent).not.toHaveStyle({ flexDirection: 'row' });
  });
});

describe('player profile records', () => {
  const day = (): string => formatsOf('en').shortDate(testApp().clock.nowMs);

  it('shows the latest win with its game and day, and the winning streak, to a winner who never lost', async () => {
    await openProfile();

    const win = screen.getByRole('button', { name: `Last win, Skyjo, ${day()}` });
    expect(within(win).getByText('Skyjo')).toBeOnTheScreen();
    expect(within(win).getByText(day())).toBeOnTheScreen();
    expect(screen.getByText('Winning streak')).toBeOnTheScreen();
    expect(screen.getByText('Personal best')).toBeOnTheScreen();
    expect(screen.queryByText('Last loss')).toBeNull();
  });

  it('shows the latest loss with its game and day, and no win row, to a player who never won', async () => {
    await openProfile('ben');

    expect(screen.getByRole('button', { name: `Last loss, Skyjo, ${day()}` })).toBeOnTheScreen();
    expect(screen.queryByText('Last win')).toBeNull();
  });

  it('keeps no score record, as raw scores do not compare from one game to another', async () => {
    await openProfile();

    expect(screen.queryByText('Best score')).toBeNull();
    expect(screen.queryByText('Worst score')).toBeNull();
  });

  it('opens the end screen of the game a record was set in', async () => {
    const gameId = await openProfile('ben');

    await userEvent.press(screen.getByRole('button', { name: `Last loss, Skyjo, ${day()}` }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/end', params: { id: gameId } });
  });

  it('keeps the streak out of the buttons: it opens nothing', async () => {
    await openProfile();

    expect(screen.queryByRole('button', { name: /^Winning streak/ })).toBeNull();
  });
});

describe('player profile', () => {
  it('writes the headline and favourite-game win rates as the language writes percentages', async () => {
    await openProfile();
    expect(screen.getAllByText(/(^|· )100%$/)).toHaveLength(2);
  });

  it('reads the recent form out as one summary', async () => {
    await openProfile();

    expect(screen.getByLabelText('Recent form: 1 win, 0 losses')).toBeTruthy();
  });

  it('writes « Modifier » on the header, named for the player, and opens their sheet', async () => {
    resetApp();
    await openProfile();

    expect(screen.getByText('Modifier')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Modifier Ana' }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/players/edit', params: { id: expect.any(String) } });
  });

  it('goes back from the header', async () => {
    await openProfile();

    await userEvent.press(screen.getByRole('button', { name: en.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe('player profile history', () => {
  // The showcase of titles above has its own « See all »: the history's is the last on the page.
  const historySeeAll = (): HostElement => required(screen.getAllByRole('button', { name: en.profile.seeAll }).at(-1), 'the history link');

  it('opens the end screen of a game of the history', async () => {
    const gameId = await openProfile();

    await userEvent.press(screen.getByRole('button', { name: /^1st: Skyjo/ }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/end', params: { id: gameId } });
  });

  it('folds the history to five rows, unfolds all of them and folds it back', async () => {
    await openProfile('ana', 6);
    expect(historyRows()).toHaveLength(5);

    await userEvent.press(historySeeAll());
    expect(historyRows()).toHaveLength(6);

    await userEvent.press(screen.getByRole('button', { name: en.profile.collapse }));
    expect(historyRows()).toHaveLength(5);
  });

  it('unfolds a long history twenty rows at a time, until « Show more » is gone', async () => {
    await openProfile('ana', 26);

    await userEvent.press(historySeeAll());
    expect(historyRows()).toHaveLength(20);

    await userEvent.press(screen.getByRole('button', { name: en.profile.showMore }));
    expect(historyRows()).toHaveLength(26);
    expect(screen.queryByRole('button', { name: en.profile.showMore })).toBeNull();
  });
});

describe('player profile titles', () => {
  it('folds the titles to four, and unfolds the whole collection once « See all » is pressed', async () => {
    const { services, store } = testApp();
    const ana = await services.players.save({ name: 'Ana', avatar: 'superhero' });
    const titles: TitleId[] = ['miracle', 'comeback', 'revenge', 'silver', 'bronze'];
    const games = titles.map((title, i) => finishedWithTitle(ana.id, `g${i}`, title));
    store.getState().hydrate({ players: store.getState().players, templates: [], games });
    setParams({ id: ana.id });
    await renderApp(<ProfileScreen />);
    expect(screen.getAllByLabelText(/×\d+$/)).toHaveLength(4);

    await userEvent.press(screen.getByRole('button', { name: en.profile.seeAll }));

    expect(screen.getAllByLabelText(/×\d+$/)).toHaveLength(5);
    expect(screen.getByRole('button', { name: en.profile.collapse })).toBeOnTheScreen();
  });
});

describe('player profile without a player or a finished game', () => {
  it('says the player no longer exists', async () => {
    setParams({ id: 'gone' });
    await renderApp(<ProfileScreen />);

    expect(screen.getByText(en.profile.missing)).toBeOnTheScreen();
  });

  it('says no game is finished yet, and shows no form, favourite games or records', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    setParams({ id: ana.id });
    await renderApp(<ProfileScreen />);

    expect(screen.getByText(en.profile.noStats)).toBeOnTheScreen();
    for (const heading of [en.profile.form, en.profile.topGames, en.profile.records]) expect(screen.queryByText(heading)).toBeNull();
  });
});
