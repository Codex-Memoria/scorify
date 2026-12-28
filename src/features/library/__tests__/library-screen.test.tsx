import React from 'react';
import { StyleSheet } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import LibraryScreen from '@/features/library/screens/LibraryScreen';
import fr from '@/i18n/fr';
import { modalOf } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** Saves a game of the user's own, from the catalogue game `catalogId` when given. */
async function saveGame(id: string, name: string, catalogId?: string): Promise<void> {
  await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId(id), name, ...(catalogId ? { catalogId } : {}) });
}

/** The list renders its first rows only, as on a phone before scrolling: searching brings a game into view. */
async function search(name: string): Promise<void> {
  await fireEvent.changeText(screen.getByLabelText(fr.catalog.search), name);
}

/**
 * Opens the filters, makes one choice of each `[group, option]` pair, and closes them again. The
 * sheet has its own « Fermer », so its buttons are looked for in its modal.
 */
async function choose(...choices: readonly (readonly [group: string, option: string])[]): Promise<void> {
  await userEvent.press(screen.getByRole('button', { name: /^Filtres/ }));
  const sheet = within(modalOf(screen.getByRole('header', { name: fr.filters.title })));
  for (const [group, option] of choices) await userEvent.press(within(screen.getByLabelText(group)).getByRole('radio', { name: option }));
  await userEvent.press(sheet.getByRole('button', { name: fr.common.close }));
}

describe('games screen', () => {
  it('puts a game back under « Tous les jeux » once its template is deleted', async () => {
    await saveGame('t1', 'Skyjo', 'skyjo');
    await renderApp(<LibraryScreen />);
    await search('Skyjo');
    expect(screen.queryByRole('button', { name: 'Skyjo' })).not.toBeOnTheScreen();

    await testApp().services.templates.delete(toTemplateId('t1'));

    expect(await screen.findByRole('button', { name: 'Skyjo' })).toBeOnTheScreen();
    expect(screen.queryByText(fr.games.mine)).not.toBeOnTheScreen();
  });

  it('writes a catalogue game’s facts on one line under its name', async () => {
    await saveGame('t1', 'Mille Sabords', 'mille-sabords');
    await renderApp(<LibraryScreen />);

    expect(screen.getByText('Dés\xa0· 1–12\xa0joueurs\xa0· 20–40\xa0min\xa0· dès\xa08\xa0ans')).toBeOnTheScreen();
  });

  it('keeps the publisher and the year off the card', async () => {
    await renderApp(<LibraryScreen />);
    await search('Mille Sabords');

    expect(screen.queryByText(/Gigamic|2012/)).toBeNull();
  });

  it.each([
    ['beside the name', false, 'row'],
    ['under the name at the largest text size', true, 'column'],
  ] as const)('puts the games played %s', async (_place, largest, direction) => {
    if (largest) atLargestText();
    await saveGame('t1', 'Skyjo');
    await renderApp(<LibraryScreen />);

    const nameLine = screen.getByText('Skyjo').parent;
    expect(StyleSheet.flatten(nameLine?.props.style).flexDirection).toBe(direction);
    expect(within(required(nameLine, 'the name line')).getByText(fr.common.games(0))).toBeOnTheScreen();
  });

  it('opens the guide of a catalogue game nobody played, without making it the user’s own', async () => {
    await renderApp(<LibraryScreen />);
    await search('Mille Sabords');

    await userEvent.press(screen.getByRole('button', { name: 'Mille Sabords' }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { catalogId: 'mille-sabords' } });
    expect(testApp().store.getState().templates).toEqual([]);
  });

  it('opens the guide of a catalogue game the user plays', async () => {
    await saveGame('t1', 'Notre Skyjo', 'skyjo');
    await renderApp(<LibraryScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.games.cardA11y('Notre Skyjo', 0) }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { catalogId: 'skyjo' } });
  });

  it('opens the guide of a game made by hand', async () => {
    await saveGame('t1', 'Mon jeu');
    await renderApp(<LibraryScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.games.cardA11y('Mon jeu', 0) }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { templateId: 't1' } });
  });

  it('has no button to add a game, nor a catalogue to open', async () => {
    await renderApp(<LibraryScreen />);

    expect(screen.queryByRole('button', { name: /Ajouter|Catalogue/ })).not.toBeOnTheScreen();
  });

  it('opens the editor on a new game from « Nouveau »', async () => {
    await renderApp(<LibraryScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.games.newButton }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/[id]', params: { id: 'new' } });
  });

  it('searches both sections by name', async () => {
    await saveGame('t1', 'Tarot', 'tarot');
    await renderApp(<LibraryScreen />);

    await search('sky');

    expect(screen.getByText('Skyjo')).toBeOnTheScreen();
    expect(screen.queryByText('Tarot')).toBeNull();
  });

  it('keeps the short games, then those a child of 8 can play, and counts the filters in force', async () => {
    await renderApp(<LibraryScreen />);

    await choose([fr.catalog.durationFilter, fr.catalog.shortFilter], [fr.catalog.ageFilter, fr.catalog.forAge(8)]);

    expect(screen.getByRole('button', { name: 'Skyjo' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: '7 Wonders' })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.filters.buttonA11y(2) })).toHaveTextContent('Filtres · 2');
  });

  it('lifts a filter from its chip', async () => {
    await renderApp(<LibraryScreen />);
    await choose([fr.catalog.category, fr.catalog.categories.dice], [fr.catalog.ageFilter, fr.catalog.forAge(8)]);

    await userEvent.press(screen.getByRole('button', { name: fr.filters.remove(fr.catalog.categories.dice) }));

    expect(screen.queryByRole('button', { name: fr.filters.remove(fr.catalog.categories.dice) })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.filters.remove(fr.catalog.forAge(8)) })).toBeOnTheScreen();
  });
});

describe('games screen header', () => {
  it.each([
    ['beside the title at the regular text size', false, 'row'],
    ['under the title at the largest text size, so the two never overlap', true, 'column'],
  ] as const)('puts « Nouveau » %s', async (_place, largest, direction) => {
    if (largest) atLargestText();
    await renderApp(<LibraryScreen />);

    const title = screen.getByRole('header', { name: fr.games.title });
    const button = screen.getByRole('button', { name: fr.games.newButton });

    expect(StyleSheet.flatten(title.parent?.props.style).flexDirection).toBe(direction);
    expect(button.parent).toBe(title.parent);
  });
});
