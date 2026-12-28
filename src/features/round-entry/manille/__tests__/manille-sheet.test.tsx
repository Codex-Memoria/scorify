import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import ManilleSheet from '@/features/round-entry/manille/screens/ManilleSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

async function openSheet(rules: Partial<Rules> = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Manille',
    rules: { ...QUICK_RULES, teamPlay: true, calculator: 'manille', ...rules },
    participants: [
      { color: 0, teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }] },
      { color: 1, teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }] },
    ],
  });
  setParams({ id: game.id });
  await renderApp(<ManilleSheet />);
  return seatIdsOf(game, 2);
}

const saved = async () => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));
  return round.scores;
};

describe('Manille deal sheet', () => {
  it('gives the winning team its points above 34, doubled without trumps', async () => {
    const [us, them] = await openSheet();
    expect(screen.getByText('Égalité 34-34 : la donne ne compte pas.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 5 à Nous' }));
    for (let i = 0; i < 3; i++) await userEvent.press(screen.getByRole('button', { name: 'Ajouter 1 à Nous' }));
    expect(screen.getByText('42 pts')).toBeOnTheScreen();
    expect(screen.getByText('26 pts')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('switch', { name: 'Sans atout' }));
    expect(screen.getByText('Points marqués : Nous, 16 (doublé, sans atout).')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [us]: 16, [them]: 0 });
  });

  it('keeps its quick bar when the game has no quick buttons, the bar being how a team’s total is set', async () => {
    const [us] = await openSheet({ quickButtons: false });

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 10 à Nous' }));

    expect(screen.getByText('44 pts')).toBeOnTheScreen();
    expect((await saved())[us]).toBe(10);
  });

  it('asks before a deal that ends the game, and ends it once confirmed', async () => {
    await openSheet({ targetScore: 8 });
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 10 à Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    expect((await endConfirmation()).getByText('Victoire : Nous avec 10.')).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('sets both teams’ points from the cards one team counts', async () => {
    const [us, them] = await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Compter les cartes' })[1], 'count of Eux'));
    for (let i = 0; i < 4; i++) await userEvent.press(screen.getByRole('button', { name: 'Dix (manille) : un de plus · Eux' }));
    expect(screen.getByLabelText('Dix (manille) : un de plus · Eux')).toBeDisabled();
    for (let i = 0; i < 6; i++) await userEvent.press(screen.getByRole('button', { name: 'Plis : un de plus · Eux' }));
    expect(screen.getByText('Points marqués : Nous, 8.')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [us]: 8, [them]: 0 });
  });

  it('offers no card to take back from a team’s count that has none', async () => {
    await openSheet();

    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Compter les cartes' })[1], 'count of Eux'));

    expect(screen.getByRole('button', { name: 'Dix (manille) : un de moins · Eux' })).toBeDisabled();
  });

  it('takes a card back from a team’s count', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Compter les cartes' })[1], 'count of Eux'));
    for (let i = 0; i < 3; i++) await userEvent.press(screen.getByRole('button', { name: 'Dix (manille) : un de plus · Eux' }));

    await userEvent.press(screen.getByRole('button', { name: 'Dix (manille) : un de moins · Eux' }));

    expect(screen.getByText('10 pts')).toBeOnTheScreen();
  });

  it('keeps a team’s count while the other team cannot step over it, and when it is reopened', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Compter les cartes' })[1], 'count of Eux'));
    for (let i = 0; i < 2; i++) await userEvent.press(screen.getByRole('button', { name: 'Dix (manille) : un de plus · Eux' }));
    expect(screen.queryByLabelText('Ajouter 1 à Nous')).toBeNull();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Total' })[1], 'total of Eux'));
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Compter les cartes' })[1], 'count of Eux'));
    expect(screen.getByText('10 pts')).toBeOnTheScreen();
  });
});

describe('Manille deal sheet of two players', () => {
  async function openSheetOfPlayers() {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Manille',
      rules: { ...QUICK_RULES, calculator: 'manille' },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    setParams({ id: game.id });
    await renderApp(<ManilleSheet />);
  }

  it('keeps the verb for a player who wins the deal', async () => {
    await openSheetOfPlayers();

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 5 à Ana' }));

    expect(screen.getByText('Ana marque 5.')).toBeOnTheScreen();
  });

  it('keeps the verb for a player who wins a deal without trumps, doubled', async () => {
    await openSheetOfPlayers();
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 5 à Ana' }));

    await userEvent.press(screen.getByRole('switch', { name: 'Sans atout' }));

    expect(screen.getByText('Ana marque 10 (doublé, sans atout).')).toBeOnTheScreen();
  });
});

describe('Manille deal sheet that cannot open', () => {
  it('says the game is not entered here when it has three seats', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Manille',
      rules: { ...QUICK_RULES, calculator: 'manille' },
      participants: [
        { guestName: 'Ana', color: 0 },
        { guestName: 'Ben', color: 1 },
        { guestName: 'Cléo', color: 2 },
      ],
    });
    setParams({ id: game.id });
    await renderApp(<ManilleSheet />);
    expect(screen.getByText('Cette partie ne se saisit pas sur cette feuille.')).toBeOnTheScreen();
  });

  it('shows the unavailable sheet, saying the game is gone, for a game that is not stored', async () => {
    setParams({ id: 'gone' });
    await renderApp(<ManilleSheet />);
    expect(screen.getByText('Cette partie n’existe plus.')).toBeOnTheScreen();
  });
});
