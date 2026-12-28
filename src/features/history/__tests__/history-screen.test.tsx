import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import HistoryScreen from '@/features/history/screens/HistoryScreen';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { firstOf } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** Far enough for a game finished on the test day to fall out of the current month. */
const FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;
const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));
/** The saved game the games are played from: the history tells them apart by name, a quick game having none. */
const SAVED_GAME = toTemplateId('saved');

/** The filter button, « Filtres » alone or with how many filters are in force. */
const filterButton = () => screen.getByRole('button', { name: /^Filtres/ });

/** Opens the filters, makes one choice of `group`, and closes them again, as a player does. */
async function choose(group: string, option: string): Promise<void> {
  await userEvent.press(filterButton());
  await userEvent.press(within(screen.getByLabelText(group)).getByRole('radio', { name: option }));
  await userEvent.press(screen.getByRole('button', { name: fr.common.close }));
}

/** Finishes a game of each name. */
async function finishGames(...names: readonly string[]): Promise<void> {
  const { games } = testApp().services;
  for (const name of names) {
    const game = await games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
    await games.finish(game.id);
  }
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('history', () => {
  it('says where the results will appear before any game is finished', async () => {
    await renderApp(<HistoryScreen />);

    expect(screen.getByText('Tes parties terminées apparaîtront ici.')).toBeOnTheScreen();
  });

  it('opens the results of a finished game', async () => {
    const { games } = testApp().services;
    const game = await games.start({ templateId: SAVED_GAME, name: 'Skyjo', rules: QUICK_RULES, participants: guests });
    const [ana, ben] = firstOf(game.participants, 2, 'seats');
    await games.submitRound(game.id, { [ana.id]: 30, [ben.id]: 10 });
    await games.finish(game.id);
    await renderApp(<HistoryScreen />);

    await userEvent.press(screen.getByRole('button', { name: /Skyjo/ }));

    expect(router.push).toHaveBeenCalledWith(`/game/${game.id}/end`);
  });

  it('opens a game in progress', async () => {
    const game = await testApp().services.games.start({ templateId: SAVED_GAME, name: 'Skyjo', rules: QUICK_RULES, participants: guests });
    await renderApp(<HistoryScreen />);

    await userEvent.press(screen.getByRole('button', { name: /Skyjo/ }));

    expect(router.push).toHaveBeenCalledWith(`/game/${game.id}`);
  });

  it('says in words where each game stands, a tie being no leader', async () => {
    const { games } = testApp().services;
    const tied = await games.start({ templateId: SAVED_GAME, name: 'Skyjo', rules: QUICK_RULES, participants: guests });
    const [ana, ben] = firstOf(tied.participants, 2, 'seats');
    await games.submitRound(tied.id, { [ana.id]: 30, [ben.id]: 30 });
    await games.finish(tied.id);
    const won = await games.start({ templateId: SAVED_GAME, name: 'Uno', rules: QUICK_RULES, participants: guests });
    await games.submitRound(won.id, { [firstOf(won.participants, 1, 'seats')[0].id]: 12 });
    await renderApp(<HistoryScreen />);

    expect(screen.getByRole('button', { name: /^Skyjo, .*, Égalité à 30, 2 joueurs, 1 tour$/ })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^Uno, .*, Ana mène avec 12, 2 joueurs, 1 tour$/ })).toBeOnTheScreen();
  });

  it('offers no filter before a game exists', async () => {
    await renderApp(<HistoryScreen />);

    expect(screen.queryByRole('button', { name: fr.filters.buttonA11y(0) })).not.toBeOnTheScreen();
  });

  it('filters the finished games by game from the filter sheet', async () => {
    await finishGames('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);

    await choose('Jeu', 'Uno');

    expect(screen.queryByRole('button', { name: /^Skyjo/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Uno/ })).toBeOnTheScreen();
  });

  it('shows the filter in force as a chip, and counts it on the button', async () => {
    await finishGames('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);

    await choose('Jeu', 'Uno');

    expect(screen.getByRole('button', { name: fr.filters.remove('Uno') })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.filters.buttonA11y(1) })).toHaveTextContent('Filtres · 1');
  });

  it('shows the games again when the chip of the filter is pressed', async () => {
    await finishGames('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await choose('Jeu', 'Uno');

    await userEvent.press(screen.getByRole('button', { name: fr.filters.remove('Uno') }));

    expect(screen.getByRole('button', { name: /Skyjo/ })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Retirer le filtre/ })).toBeNull();
  });

  it('lifts every filter from the filter sheet', async () => {
    await finishGames('Skyjo', 'Uno');
    await renderApp(<HistoryScreen />);
    await choose('Jeu', 'Uno');
    await userEvent.press(filterButton());

    await userEvent.press(screen.getByRole('button', { name: fr.filters.clearAll }));

    expect(within(screen.getByLabelText('Jeu')).getByRole('radio', { name: fr.history.allGames })).toBeChecked();
    expect(screen.queryByRole('button', { name: /^Retirer le filtre/ })).toBeNull();
  });

  it('offers to show everything when the filters keep no finished game', async () => {
    const app = testApp();
    await finishGames('Skyjo');
    app.clock.nowMs += FORTY_DAYS_MS;
    await renderApp(<HistoryScreen />);
    await choose('Période', 'Ce mois-ci');

    await userEvent.press(screen.getByRole('button', { name: fr.filters.clearAll }));

    expect(screen.getByRole('button', { name: /Skyjo/ })).toBeOnTheScreen();
  });

  it('narrows the games in progress too, and counts the finished games it keeps out of all of them', async () => {
    await finishGames('Skyjo', 'Uno');
    for (const name of ['Dixit', 'Uno'])
      await testApp().services.games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
    await renderApp(<HistoryScreen />);
    expect(screen.getByText('2 parties terminées')).toBeOnTheScreen();

    await choose('Jeu', 'Uno');

    expect(screen.queryByRole('button', { name: /^Dixit/ })).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Uno/ })).toHaveLength(2);
    expect(screen.getByText('1 partie terminée sur 2')).toBeOnTheScreen();
  });

  it('drops the section of games in progress when none passes, and keeps the finished ones', async () => {
    await finishGames('Skyjo');
    await testApp().services.games.start({ templateId: SAVED_GAME, name: 'Uno', rules: QUICK_RULES, participants: guests });
    await renderApp(<HistoryScreen />);
    expect(screen.getByText(fr.history.running)).toBeOnTheScreen();

    await choose('Jeu', 'Skyjo');

    expect(screen.queryByText(fr.history.running)).toBeNull();
    expect(screen.getByRole('button', { name: /^Skyjo/ })).toBeOnTheScreen();
  });

  it('shows a single « no match » card when the filters keep no game at all', async () => {
    const app = testApp();
    await finishGames('Skyjo');
    await testApp().services.games.start({ templateId: SAVED_GAME, name: 'Uno', rules: QUICK_RULES, participants: guests });
    app.clock.nowMs += FORTY_DAYS_MS;
    await renderApp(<HistoryScreen />);

    await choose('Période', 'Ce mois-ci');

    expect(screen.getAllByText(fr.history.noGameMatch)).toHaveLength(1);
    expect(screen.getByText('Aucune partie ne correspond à ces filtres.')).toBeOnTheScreen();
    expect(screen.queryByText(fr.history.noMatch)).toBeNull();
    expect(screen.queryByText(fr.history.running)).toBeNull();
    expect(screen.getByRole('button', { name: fr.filters.clearAll })).toBeOnTheScreen();
  });

  it('keeps the finished section’s own « no match » card while a game in progress passes', async () => {
    const { games } = testApp().services;
    await finishGames('Skyjo');
    for (const name of ['Uno', 'Skyjo']) await games.start({ templateId: SAVED_GAME, name, rules: QUICK_RULES, participants: guests });
    await renderApp(<HistoryScreen />);

    await choose('Jeu', 'Uno');

    expect(screen.getByText('Aucune partie terminée ne correspond à ces filtres.')).toBeOnTheScreen();
    expect(screen.queryByText(fr.history.noGameMatch)).toBeNull();
    expect(screen.getByText(fr.history.running)).toBeOnTheScreen();
  });
});
