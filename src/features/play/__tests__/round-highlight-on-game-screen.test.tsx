import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, screen, userEvent } from '@testing-library/react-native';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import GameScreen from '@/features/play/screens/GameScreen';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setFocused, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const NEW_LEADER = /Ben prend la tête|Ben passe devant/;

const highlight = () => screen.queryByRole('alert', { name: NEW_LEADER });

/** A game of Ana and Ben where Ana leads after one round, opened on the game screen. */
async function openGame(): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: 5 });
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  return game.id;
}

/** Saves a round that gives Ben the lead, as a sheet closing over the game screen does. */
async function saveBenLeading(id: GameId): Promise<void> {
  const game = testApp()
    .store.getState()
    .games.find((g) => g.id === id);
  if (!game) throw new Error('The game is gone');
  const [, ben] = seatIdsOf(game, 2);
  await act(() => testApp().services.games.submitRound(id, { [ben]: 10 }));
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('round highlight on the game screen', () => {
  it('tells the highlight of a round just saved, as an alert', async () => {
    const id = await openGame();
    expect(highlight()).toBeNull();

    await saveBenLeading(id);

    expect(highlight()).toBeOnTheScreen();
  });

  it('goes when the player taps it', async () => {
    const id = await openGame();
    await saveBenLeading(id);

    await userEvent.press(screen.getByRole('alert', { name: NEW_LEADER }));

    expect(highlight()).toBeNull();
  });

  it('is not drawn over the podium', async () => {
    const id = await openGame();
    await saveBenLeading(id);

    await userEvent.press(screen.getByRole('radio', { name: fr.game.podium }));

    expect(highlight()).toBeNull();
  });

  it('waits while a sheet covers the screen, and shows once the screen has the focus back', async () => {
    const id = await openGame();
    await act(() => setFocused(false));

    await saveBenLeading(id);
    expect(highlight()).toBeNull();

    await act(() => setFocused(true));

    expect(highlight()).toBeOnTheScreen();
  });
});
