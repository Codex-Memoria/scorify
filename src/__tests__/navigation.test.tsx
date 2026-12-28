import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { router, Stack } from 'expo-router';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import DartsRoute from '@/app/game/[id]/darts';
import EndRoute from '@/app/game/[id]/end';
import GameRoute from '@/app/game/[id]/index';
import RoundRoute from '@/app/game/[id]/round';
import NewGameRoute from '@/app/game/new';
import PlayerEditRoute from '@/app/players/edit';
import TabsLayout from '@/app/(tabs)/_layout';
import GamesTab from '@/app/(tabs)/games';
import HistoryTab from '@/app/(tabs)/history';
import HomeTab from '@/app/(tabs)/index';
import PlayerProfileRoute from '@/app/(tabs)/players/[id]';
import PlayersTabLayout from '@/app/(tabs)/players/_layout';
import PlayersRoute from '@/app/(tabs)/players/index';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { firstOf } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

// The real Expo Router, not the stand-in every other test gets: route names, params and redirects
// are the ones the app ships.
jest.unmock('expo-router');

/** The root layout of the test routes: the providers and a stack with no header, not the app's own root layout. */
function TestStackLayout(): React.JSX.Element {
  return (
    <TestProviders>
      <Stack screenOptions={{ headerShown: false }} />
    </TestProviders>
  );
}

const ROUTES = {
  _layout: TestStackLayout,
  'game/[id]/index': GameRoute,
  'game/[id]/round': RoundRoute,
  'game/[id]/darts': DartsRoute,
  'game/[id]/end': EndRoute,
  'game/new': NewGameRoute,
  '(tabs)/_layout': TabsLayout,
  '(tabs)/index': HomeTab,
  '(tabs)/games': GamesTab,
  '(tabs)/history': HistoryTab,
  '(tabs)/players/_layout': PlayersTabLayout,
  '(tabs)/players/index': PlayersRoute,
  '(tabs)/players/[id]': PlayerProfileRoute,
  'players/edit': PlayerEditRoute,
};

beforeEach(() => {
  resetApp();
});

describe('navigation', () => {
  it('plays a round, finishes the game and starts the rematch, whose board goes back to the home', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: QUICK_RULES,
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const view = await renderRouter(ROUTES, { initialUrl: '/' });
    await act(() => router.push(`/game/${game.id}`));

    await userEvent.press(await screen.findByRole('button', { name: fr.roundWords.round.title(1) }));
    expect(view.getPathname()).toBe(`/game/${game.id}/round`);
    await fireEvent.changeText(screen.getByLabelText(fr.round.scoreA11y('Ana')), '12');
    await fireEvent.changeText(screen.getByLabelText(fr.round.scoreA11y('Ben')), '7');
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.validate }));
    await waitFor(() => expect(view.getPathname()).toBe(`/game/${game.id}`));

    await userEvent.press(await screen.findByRole('button', { name: fr.game.finish }));
    // Two buttons share the name: the first is the screen's, the second the dialog's.
    const [, confirm] = firstOf(await screen.findAllByRole('button', { name: fr.game.finish }), 2, 'finish buttons');
    await userEvent.press(confirm);
    await waitFor(() => expect(view.getPathname()).toBe(`/game/${game.id}/end`));

    await userEvent.press(await screen.findByRole('button', { name: fr.end.rematch }));
    expect(view.getPathname()).toBe('/game/new');
    // Through a second step, whose guard on going back must let the new game take the setup's place.
    await userEvent.press(await screen.findByRole('button', { name: fr.newGame.changePlayers }));
    await userEvent.press(await screen.findByRole('button', { name: fr.newGame.launch }));
    await waitFor(() => expect(testApp().store.getState().games).toHaveLength(2));
    const rematch = testApp()
      .store.getState()
      .games.find((g) => g.id !== game.id);
    await waitFor(() => expect(view.getPathname()).toBe(`/game/${rematch?.id}`));

    await act(() => router.back());
    expect(view.getPathname()).toBe('/');
  });

  it('asks before cancelling a darts visit taken back, stays when refused and leaves once it is dropped', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Fléchettes',
      rules: { ...QUICK_RULES, calculator: 'darts', targetScore: 101, darts: {} },
      participants: ['Alice', 'Bruno'].map((guestName, color) => ({ guestName, color })),
    });
    const view = await renderRouter(ROUTES, { initialUrl: `/game/${game.id}` });
    await act(() => router.push(`/game/${game.id}/darts`));
    await userEvent.press(await screen.findByRole('button', { name: fr.darts.keypad }));
    await userEvent.press(screen.getByRole('radio', { name: 'Triple' }));
    await userEvent.press(screen.getByRole('button', { name: '20' }));
    await userEvent.press(screen.getByRole('button', { name: fr.darts.validate }));
    await userEvent.press(await screen.findByRole('button', { name: fr.darts.correctVisit('Alice') }));
    await userEvent.press(screen.getByRole('button', { name: fr.darts.correctConfirm }));
    await screen.findByText(fr.darts.throwOf('Alice'));

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));
    expect(await screen.findByText(fr.darts.leaveBody)).toBeOnTheScreen();
    // Two buttons share the name: the first is the screen's, the second the dialog's.
    const [, refuse] = firstOf(screen.getAllByRole('button', { name: fr.confirm.cancel }), 2, 'cancel buttons');
    await userEvent.press(refuse);
    expect(view.getPathname()).toBe(`/game/${game.id}/darts`);
    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));
    await userEvent.press(await screen.findByRole('button', { name: fr.darts.leaveConfirm }));

    await waitFor(() => expect(view.getPathname()).toBe(`/game/${game.id}`));
  });

  it('lands on the players list when a player is deleted from the sheet opened on their profile', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    const view = await renderRouter(ROUTES, { initialUrl: '/players' });
    await act(() => router.push({ pathname: '/players/[id]', params: { id: ana.id } }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.edit('Ana') }));
    await userEvent.press(await screen.findByRole('button', { name: fr.playerEdit.deleteButton }));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(view.getPathname()).toBe('/players'));
    expect(screen.queryByText(fr.profile.missing)).toBeNull();
    expect(screen.queryByRole('header', { name: fr.playerEdit.editTitle })).toBeNull();
    expect(screen.getByRole('header', { name: fr.players.title })).toBeOnTheScreen();
  });

  it('lands on the players list when a player is deleted from the sheet opened on the list', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    const view = await renderRouter(ROUTES, { initialUrl: '/players' });
    await userEvent.press(await screen.findByRole('button', { name: fr.common.edit('Ana') }));
    await userEvent.press(await screen.findByRole('button', { name: fr.playerEdit.deleteButton }));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(testApp().store.getState().players).toEqual([]));
    await waitFor(() => expect(view.getPathname()).toBe('/players'));
    expect(screen.queryByRole('header', { name: fr.playerEdit.editTitle })).toBeNull();
    expect(screen.getByRole('header', { name: fr.players.title })).toBeOnTheScreen();
    expect(screen.getByText(fr.players.empty)).toBeOnTheScreen();
  });

  it('lands on the players list when a player is deleted from the sheet opened by a link', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    const view = await renderRouter(ROUTES, { initialUrl: `/players/edit?id=${ana.id}` });
    await userEvent.press(await screen.findByRole('button', { name: fr.playerEdit.deleteButton }));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(view.getPathname()).toBe('/players'));
    expect(screen.queryByRole('header', { name: fr.playerEdit.editTitle })).toBeNull();
    expect(screen.getByRole('header', { name: fr.players.title })).toBeOnTheScreen();
  });
});
