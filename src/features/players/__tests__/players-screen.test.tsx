import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import PlayersScreen from '@/features/players/screens/PlayersScreen';
import { isGroupedByAncestor } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import fr from '@/i18n/fr';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** The button that opens a player's profile, by the record it alone gives; Testing Library counts the hidden initials in its name. */
const rowOf = (name: string): HostElement => screen.getByRole('button', { name: new RegExp(`${name}.*%`) });

describe('players screen', () => {
  it('puts « Modifier » under the player at the largest text size, so the name keeps the whole width', async () => {
    atLargestText();
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    expect(screen.getByRole('button', { name: 'Modifier Ana' }).parent).not.toHaveStyle({ flexDirection: 'row' });
  });

  it('lists each player with a « Modifier » button, named for the player', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await testApp().services.players.save({ name: 'Ben', avatar: 'alien' });
    await renderApp(<PlayersScreen />);

    expect(screen.getAllByText('Modifier')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Modifier Ana' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Modifier Ben' })).toBeOnTheScreen();
  });

  it('opens the sheet of the player whose « Modifier » is pressed', async () => {
    const ben = await testApp().services.players.save({ name: 'Ben', avatar: 'alien' });
    await renderApp(<PlayersScreen />);

    await userEvent.press(screen.getByRole('button', { name: 'Modifier Ben' }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/players/edit', params: { id: ben.id } });
  });

  it('opens the profile of the player whose row is pressed', async () => {
    const ana = await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    await userEvent.press(rowOf('Ana'));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/players/[id]', params: { id: ana.id } });
  });

  it('opens the new player sheet from the « Ajouter » button', async () => {
    await renderApp(<PlayersScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.add }));

    expect(router.push).toHaveBeenCalledWith('/players/edit');
  });

  it('offers the delete to a screen reader as an action of the row, and deletes once confirmed', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    await fireEvent(rowOf('Ana'), 'accessibilityAction', { nativeEvent: { actionName: 'delete' } });
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(testApp().store.getState().players).toEqual([]));
  });

  it('keeps the edit button beside the row button, so screen readers reach it', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    expect(isGroupedByAncestor(screen.getByRole('button', { name: 'Modifier Ana' }))).toBe(false);
  });

  it('deletes a player from the action their row uncovers when swiped, once confirmed', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.remove('Ana') }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(testApp().store.getState().players).toEqual([]));
  });

  it('scrolls the search, the players and the swipe hint as one list, so large text leaves no frozen block', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    // No role names a scroll view: the host component is its only trace.
    type Node = { type: unknown; parent: unknown } | null;
    const scrollOf = (node: Node): Node => (node === null || node.type === 'RCTScrollView' ? node : scrollOf(node.parent as Node));
    const list = scrollOf(screen.getByRole('button', { name: 'Modifier Ana' }));
    expect(list).not.toBeNull();
    expect(scrollOf(screen.getByLabelText('Rechercher un joueur'))).toBe(list);
    expect(scrollOf(screen.getByText(fr.players.swipeHint))).toBe(list);
  });

  it('says no one matches a search that finds nobody', async () => {
    await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
    await renderApp(<PlayersScreen />);

    await fireEvent.changeText(screen.getByLabelText('Rechercher un joueur'), 'Zoé');

    expect(screen.getByText('Personne ne porte ce nom.')).toBeOnTheScreen();
  });

  it('invites to add players while there are none', async () => {
    await renderApp(<PlayersScreen />);

    expect(screen.getByText('Ajoute les personnes avec qui tu joues.')).toBeOnTheScreen();
  });
});
