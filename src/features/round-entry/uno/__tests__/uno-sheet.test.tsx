import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import UnoSheet from '@/features/round-entry/uno/screens/UnoSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { WinCondition } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { modalOf } from '@/test/a11y';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

async function openGame(winCondition: WinCondition, calculator: 'uno' | 'unoFlip' = 'uno', targetScore?: number) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno',
    rules: { ...QUICK_RULES, winCondition, calculator, ...(targetScore === undefined ? {} : { targetScore }) },
    participants: ['Ana', 'Ben', 'Cléo', 'Dan'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<UnoSheet />);
  return game;
}

async function openSheet(winCondition: WinCondition, calculator: 'uno' | 'unoFlip' = 'uno', targetScore?: number) {
  return seatIdsOf(await openGame(winCondition, calculator, targetScore), 4);
}

const add = async (who: string, ...cards: string[]) => {
  for (const card of cards) await userEvent.press(screen.getByRole('button', { name: `Ajouter ${card} à la main · ${who}` }));
};

const saved = async () => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la manche' })));
  return round.scores;
};

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('Uno round sheet', () => {
  it('announces the players as one radio group asking who went out, the winner checked', async () => {
    await openSheet('highest');
    const group = screen.getByLabelText('A fini ?');
    expect(group).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(group).getAllByRole('radio')).toHaveLength(4);

    await userEvent.press(within(group).getByRole('radio', { name: 'Cléo, A fini ?' }));

    expect(within(group).getByRole('radio', { name: 'Cléo, A vidé sa main' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: 'Ana, A fini ?' })).not.toBeChecked();
  });

  it('gives the player who went out the cards left in the other hands', async () => {
    const [ana, ben, cleo, dan] = await openSheet('highest');
    expect(screen.getByText('Qui a vidé sa main ? Touche « A fini ? » sur sa carte.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Cléo, A fini ?' }));
    await add('Ana', 'un 7', '+2');
    await add('Ben', 'Couleur');
    await add('Dan', 'un 3', 'un 5', 'Passer');
    expect(screen.getByText('3 cartes · 28 points en main')).toBeOnTheScreen();
    expect(await saved()).toEqual({ [ana]: 0, [ben]: 0, [cleo]: 105, [dan]: 0 });
  });

  it('asks before a round that ends the game, and ends it once confirmed', async () => {
    await openSheet('highest', 'uno', 100);
    await userEvent.press(screen.getByRole('radio', { name: 'Cléo, A fini ?' }));
    await add('Ana', 'un 7', '+2');
    await add('Ben', 'Couleur');
    await add('Dan', 'un 3', 'un 5', 'Passer');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));

    expect((await endConfirmation()).getByText('Cléo gagne avec 105.')).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('puts back a card tapped in the hand', async () => {
    await openSheet('highest');
    await add('Ana', 'un 9', '+4');
    await userEvent.press(screen.getByRole('button', { name: 'Retirer un 9 de la main · Ana' }));
    expect(screen.getByText('1 carte · 50 points en main')).toBeOnTheScreen();
  });

  it('counts the Uno Flip side in play, and empties the hands when it changes', async () => {
    const [ana] = await openSheet('highest', 'unoFlip');
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, A fini ?' }));
    expect(screen.queryByLabelText('Ajouter Pioche couleur à la main · Ben')).toBeNull();
    await add('Ben', 'un 7');
    await userEvent.press(screen.getByRole('radio', { name: 'Sombre' }));
    await userEvent.press(await screen.findByRole('button', { name: 'Changer de face' }));
    expect(screen.queryByLabelText('Retirer un 7 de la main · Ben')).toBeNull();
    await add('Ben', 'Pioche couleur', 'Passer tous');
    expect((await saved())[ana]).toBe(90);
  });

  it('keeps the hands and the side when the change of side is declined', async () => {
    await openSheet('highest', 'unoFlip');
    await add('Ben', 'un 7');
    await userEvent.press(screen.getByRole('radio', { name: 'Sombre' }));

    await userEvent.press(within(modalOf(await screen.findByText('Changer de face ?'))).getByRole('button', { name: fr.confirm.cancel }));

    expect(screen.queryByText('Changer de face ?')).toBeNull();
    expect(screen.getByRole('button', { name: 'Retirer un 7 de la main · Ben' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Claire' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sombre' })).not.toBeChecked();
  });

  it('closes from its header', async () => {
    await openSheet('highest');

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('reopens the round in free entry', async () => {
    const game = await openGame('highest');

    await userEvent.press(screen.getByRole('button', { name: fr.tarot.freeEntry }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).not.toHaveBeenCalled();
  });

  it('scores each player’s own hand when the lowest score wins', async () => {
    const [ana, ben, cleo, dan] = await openSheet('lowest');
    await userEvent.press(screen.getByRole('radio', { name: 'Ana, A fini ?' }));
    await add('Ben', 'un 8', 'Inversion');
    await add('Cléo', 'Couleur', 'Passer');
    expect(await saved()).toEqual({ [ana]: 0, [ben]: 28, [cleo]: 70, [dan]: 0 });
  });
});
