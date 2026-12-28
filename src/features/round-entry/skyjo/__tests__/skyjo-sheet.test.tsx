import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import SkyjoSheet from '@/features/round-entry/skyjo/screens/SkyjoSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { pressOnFakeClock } from '@/test/pressClock';

async function openSheet(rules: Partial<Rules> = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: {
      ...QUICK_RULES,
      winCondition: 'lowest',
      allowNegative: true,
      calculator: 'skyjo',
      quickButtons: true,
      ...rules,
    },
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<SkyjoSheet />);
  return game;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

const saved = async (game: Awaited<ReturnType<typeof openSheet>>) => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la manche' })));
  return game.participants.map((p) => round.scores[p.id]);
};

describe('Skyjo round sheet', () => {
  it('announces the players as one radio group asking who ended the round, the finisher checked', async () => {
    await openSheet();
    const group = screen.getByLabelText('A fini ?');
    expect(group).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(group).queryAllByRole('radio', { name: /, A fini \?$/ })).toHaveLength(3);

    await userEvent.press(within(group).getByRole('radio', { name: 'Ben, A fini ?' }));

    expect(within(group).getByRole('radio', { name: 'Ben, A fini' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: 'Ana, A fini ?' })).not.toBeChecked();
  });

  it('takes the finisher back when their radio is pressed again', async () => {
    await openSheet();
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));

    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini' }));

    expect(screen.getByRole('radio', { name: 'Ben, A fini ?' })).not.toBeChecked();
  });

  it('doubles the finisher when someone else has as little or less, and saves the round', async () => {
    const game = await openSheet();
    await fireEvent.changeText(screen.getByLabelText('Total · Ana'), '14');
    await fireEvent.changeText(screen.getByLabelText('Total · Ben'), '22');
    await fireEvent.changeText(screen.getByLabelText('Total · Cléo'), '-3');
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, A fini ?' }));
    expect(screen.getByText('Ana : score doublé, quelqu’un d’autre a un total égal ou plus petit.')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([28, 22, -3]);
  });

  it('steps a total with the quick scores', async () => {
    await openSheet();
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 10 à Ana' }));
    await userEvent.press(screen.getByRole('button', { name: 'Retirer 1 à Ana' }));
    expect(screen.getByLabelText('Total · Ana')).toHaveDisplayValue('9');
  });

  it('draws no quick scores without quick buttons, the buttons around a total staying', async () => {
    await openSheet({ quickButtons: false });

    expect(screen.getByRole('button', { name: 'Ajouter 1 à Ana' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ajouter 10 à Ana' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retirer 5 à Ana' })).toBeNull();
  });

  it('writes the step on the buttons around a total, as free entry does, and gives the guidance as the field’s hint', async () => {
    await openSheet();

    expect(screen.getByRole('button', { name: 'Retirer 1 à Ana' })).toHaveTextContent('−1');
    expect(screen.getByRole('button', { name: 'Ajouter 1 à Ana' })).toHaveTextContent('+1');
    expect(screen.getByLabelText('Total · Ana')).toHaveProp('accessibilityHint', 'Nombres entiers, négatifs possibles');
  });

  it('adds up a grid entered card by card, without a column of three matching cards', async () => {
    const game = await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Grille' })[0], 'grid of Ana'));
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' }));
    // The keypad moves on to the next empty card after each value: 7 down the first column, then 5.
    for (const v of [7, 1, 2, 3, 7, 1, 2, 3, 7, 0, 0, 5]) await userEvent.press(screen.getByRole('button', { name: `Valeur ${v}` }));
    expect(screen.getByText('1 colonne de trois cartes identiques : retirée du total.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));
    expect((await saved(game))[0]).toBe(17);
  });

  it('announces the cards of a grid as one radio group, the card being entered checked', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Grille' })[0], 'grid of Ana'));
    const grid = screen.getByLabelText('Grille · Ana');
    expect(grid).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(grid).getAllByRole('radio')).toHaveLength(12);

    await userEvent.press(within(grid).getByRole('radio', { name: 'Ana, ligne 1, colonne 2 : vide' }));

    expect(within(grid).getByRole('radio', { name: 'Ana, ligne 1, colonne 2 : vide' })).toBeChecked();
    expect(within(grid).getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' })).not.toBeChecked();
    expect(within(grid).queryByRole('button')).toBeNull();
  });

  it('empties the card being entered when « Vider la case » is pressed, the keypad staying on it', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Grille' })[0], 'grid of Ana'));
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valeur 7' }));
    expect(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : 7' })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : 7' }));

    await userEvent.press(screen.getByRole('button', { name: 'Vider la case' }));

    expect(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' })).toBeChecked();
  });

  it('closes the keypad when « Terminé » is pressed, the cards entered staying', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Grille' })[0], 'grid of Ana'));
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valeur 7' }));

    await userEvent.press(screen.getByRole('button', { name: 'Terminé' }));

    expect(screen.queryByRole('button', { name: 'Valeur 7' })).toBeNull();
    expect(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : 7' })).toBeOnTheScreen();
  });

  it('names each player’s entry mode as a radio group, the total checked until the grid is picked', async () => {
    await openSheet();
    const groups = screen.getAllByLabelText('Saisie des scores');
    expect(groups).toHaveLength(3);
    const ana = required(groups[0], 'mode group of Ana');
    expect(ana).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(ana).getByRole('radio', { name: 'Total' })).toBeChecked();
    expect(within(ana).getByRole('radio', { name: 'Grille' })).not.toBeChecked();

    await userEvent.press(within(ana).getByRole('radio', { name: 'Grille' }));

    expect(within(ana).getByRole('radio', { name: 'Grille' })).toBeChecked();
    expect(within(ana).getByRole('radio', { name: 'Total' })).not.toBeChecked();
  });

  it('says who wins once someone reaches the target', async () => {
    await openSheet({ targetScore: 100 });
    await fireEvent.changeText(screen.getByLabelText('Total · Ana'), '101');
    await fireEvent.changeText(screen.getByLabelText('Total · Ben'), '30');
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));
    expect(screen.getByText('Quelqu’un atteint 100 : Cléo gagne la partie avec 0.')).toBeOnTheScreen();
  });

  it('asks before a round that ends the game, naming the winner, and ends it once confirmed', async () => {
    const game = await openSheet({ targetScore: 100 });
    await fireEvent.changeText(screen.getByLabelText('Total · Ana'), '101');
    await fireEvent.changeText(screen.getByLabelText('Total · Ben'), '30');
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));

    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));

    expect((await endConfirmation()).getByText('Cléo gagne avec 0.')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.status
    ).toBe('finished');
  });

  it('keeps the sheet and saves nothing when the end is not confirmed', async () => {
    await openSheet({ targetScore: 100 });
    await fireEvent.changeText(screen.getByLabelText('Total · Ana'), '101');
    await fireEvent.changeText(screen.getByLabelText('Total · Ben'), '30');
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByLabelText('Total · Ana')).toHaveDisplayValue('101');
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('waits for every card of a grid before saving the round', async () => {
    await openSheet();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Grille' })[0], 'grid of Ana'));
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, ligne 1, colonne 1 : vide' }));
    for (const v of [5, 5, 5]) await userEvent.press(screen.getByRole('button', { name: `Valeur ${v}` }));
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));
    expect(screen.getByText('Grille incomplète · Ana : 3 / 12 cartes.')).toBeOnTheScreen();
    expect(screen.getByText('Valider la manche')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));
    expect(router.back).not.toHaveBeenCalled();
  });

  it('refuses a typed total no grid can make', async () => {
    await openSheet();
    await fireEvent.changeText(screen.getByLabelText('Total · Ana'), '500');
    await userEvent.press(screen.getByRole('radio', { name: 'Ben, A fini ?' }));
    expect(screen.getByText('Total impossible · Ana : entre −24 et 144.')).toBeOnTheScreen();
  });
});
