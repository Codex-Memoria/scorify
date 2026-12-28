import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import MeneSheet from '@/features/round-entry/mene/screens/MeneSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { endConfirmation } from '@/test/endConfirmation';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

/** Two teams already at 8–5, as in the mockup. */
async function openSheet(calculator: 'petanque' | 'palet', targetScore?: number) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: calculator,
    rules: { ...QUICK_RULES, calculator, ...(targetScore === undefined ? {} : { targetScore }), teamPlay: true },
    participants: [
      { color: 0, teamName: 'Bleus', members: [{ guestName: 'Alice' }, { guestName: 'Bruno' }] },
      { color: 2, teamName: 'Oranges', members: [{ guestName: 'Chloé' }, { guestName: 'David' }] },
    ],
  });
  const [blue, orange] = seatIdsOf(game, 2);
  for (const [b, o] of [
    [5, 0],
    [0, 5],
    [3, 0],
  ] as const) {
    await testApp().services.games.submitRound(game.id, { [blue]: b, [orange]: o });
  }
  setParams({ id: game.id });
  await renderApp(<MeneSheet />);
  return { blue, orange, game };
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Mène sheet', () => {
  it('closes from its header', async () => {
    await openSheet('petanque', 13);

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('reopens the round in free entry', async () => {
    const { game } = await openSheet('petanque', 13);

    await userEvent.press(screen.getByRole('button', { name: fr.tarot.freeEntry }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).not.toHaveBeenCalled();
  });

  it('says what the mène comes to once its team and points are picked', async () => {
    await openSheet('petanque', 13);
    const said = heardAnnouncements();

    await userEvent.press(screen.getByRole('radio', { name: 'Bleus' }));
    await userEvent.press(screen.getByRole('radio', { name: '2 boules' }));

    expect(said).toEqual([fr.mene.preview('Bleus', 2, 10, 5)]);
  });

  it('shows neither a target nor what each team still needs to reach one in a game without target', async () => {
    await openSheet('petanque');

    expect(screen.queryByText(/^Partie en/)).toBeNull();
    expect(screen.queryByText(/^reste /)).toBeNull();
  });

  it('draws the target as one segment a point to win, filled from the left up to each team’s total', async () => {
    await openSheet('petanque', 13);

    const segments = screen.getAllByTestId('goal-segment', { includeHiddenElements: true });
    const [bleus, oranges] = [segments.slice(0, 13), segments.slice(13)];
    const empty = styleOf(required(oranges[5], 'an empty segment')).backgroundColor;

    expect(segments).toHaveLength(26);
    expect(bleus.map((segment) => styleOf(segment).backgroundColor === empty)).toEqual(Array.from({ length: 13 }, (_, i) => i >= 8));
    expect(oranges.map((segment) => styleOf(segment).backgroundColor === empty)).toEqual(Array.from({ length: 13 }, (_, i) => i >= 5));
  });

  it('draws no segments in a game without target', async () => {
    await openSheet('petanque');
    expect(screen.queryAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(0);
  });

  it('draws no segments for a target of more than 26 points', async () => {
    await openSheet('palet', 27);
    expect(screen.queryAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(0);
    expect(screen.getByText('reste 19')).toBeOnTheScreen();
  });

  it('scores a pétanque mène and says when it wins the game', async () => {
    const { blue, orange } = await openSheet('petanque', 13);
    expect(screen.getByText('Partie en 13')).toBeOnTheScreen();
    expect(screen.getByText('Choisis l’équipe qui marque et le nombre de points.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Bleus' }));
    await userEvent.press(screen.getByRole('radio', { name: '5 boules' }));
    expect(screen.getByText('Bleus +5 : 13 à 5, partie gagnée')).toBeOnTheScreen();
    expect(screen.queryByLabelText('7 boules')).toBeNull();

    await userEvent.press(screen.getByRole('button', { name: 'Valider la mène' }));
    expect((await endConfirmation()).getByText('Victoire : Bleus avec 13.')).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(round.scores).toEqual({ [blue]: 5, [orange]: 0 });
  });

  it('keeps the mène, and saves nothing, when the end is not confirmed', async () => {
    await openSheet('petanque', 13);
    await userEvent.press(screen.getByRole('radio', { name: 'Bleus' }));
    await userEvent.press(screen.getByRole('radio', { name: '5 boules' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valider la mène' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir à la mène' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByRole('radio', { name: '5 boules' })).toBeChecked();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(3);
  });

  it('counts up to eight palets in a mène', async () => {
    await openSheet('palet', 12);
    await userEvent.press(screen.getByRole('radio', { name: 'Bleus' }));
    await userEvent.press(screen.getByRole('radio', { name: '3 palets' }));
    expect(screen.getByText('Bleus +3 : 11 à 5')).toBeOnTheScreen();
    expect(screen.getByLabelText('8 palets')).toBeOnTheScreen();
  });

  it('writes a mène’s chip as its team’s initial and the points', async () => {
    await openSheet('petanque', 13);

    expect(within(screen.getByLabelText('Mène 3 : Bleus +3')).getByText('B +3')).toBeOnTheScreen();
  });

  it('names the mène itself when both teams scored it, as free entry allows', async () => {
    const { blue, orange, game } = await openSheet('petanque', 13);

    await act(() => testApp().services.games.submitRound(game.id, { [blue]: 1, [orange]: 2 }));

    expect(screen.getByRole('button', { name: fr.roundWords.mene.undoLast })).toBeOnTheScreen();
  });

  it('lists the mènes played and takes back the last one', async () => {
    await openSheet('petanque', 13);
    expect(screen.getByLabelText('Mène 3 : Bleus +3')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler : +3 Bleus' }));
    await userEvent.press(await screen.findByRole('button', { name: 'Annuler la mène' }));
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(2);
  });
});
