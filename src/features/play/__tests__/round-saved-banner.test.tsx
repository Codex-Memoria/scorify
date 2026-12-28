import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

/** A game of Ana and Ben with `rounds` played, opened on the game screen. */
async function openGame(rounds: number): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  for (let r = 0; r < rounds; r++) await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  return game.id;
}

/** Saves one more round of 10 each, as a sheet closing over the game screen does. */
async function saveRound(id: GameId): Promise<void> {
  const game = testApp()
    .store.getState()
    .games.find((g) => g.id === id);
  if (!game) throw new Error('The game is gone');
  await act(() => testApp().services.games.submitRound(id, Object.fromEntries(game.participants.map((p) => [p.id, 10]))));
}

const banner = (round: number) => screen.queryByLabelText(fr.roundWords.round.saved(round));

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round saved banner', () => {
  it('says nothing on opening the game', async () => {
    await openGame(2);

    expect(screen.queryByText(/enregistré$/)).toBeNull();
  });

  it('tells the round just saved, as a text with no action, in a role Android accepts', async () => {
    const id = await openGame(2);

    await saveRound(id);

    const saved = screen.getByLabelText(fr.roundWords.round.saved(3));
    expect(saved).toHaveProp('accessibilityRole', 'text');
    expect(within(saved).getByText(fr.roundWords.round.saved(3))).toBeOnTheScreen();
    expect(within(saved).queryByRole('button')).toBeNull();
    expect(screen.queryByRole('button', { name: fr.common.cancel })).toBeNull();
  });

  it('is told politely, without taking the focus', async () => {
    const sendEvent = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
    const id = await openGame(1);

    await saveRound(id);

    expect(banner(2)).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(sendEvent).not.toHaveBeenCalled();
  });

  it('stays however long the player waits, there being no timer', async () => {
    const id = await openGame(1);
    await saveRound(id);

    await act(() => jest.advanceTimersByTime(10 * 60 * 1000));

    expect(banner(2)).toBeOnTheScreen();
  });

  it('gives way to the round it tells of next', async () => {
    const id = await openGame(1);
    await saveRound(id);

    await saveRound(id);

    expect(banner(2)).toBeNull();
    expect(banner(3)).toBeOnTheScreen();
  });

  it('goes when the player opens the next round', async () => {
    const id = await openGame(1);
    await saveRound(id);

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.title(3) }));

    expect(banner(2)).toBeNull();
    expect(router.push).toHaveBeenCalled();
  });

  it.each<[action: string, perform: () => Promise<void>]>([
    ['opens the menu', () => userEvent.press(screen.getByRole('button', { name: fr.game.options }))],
    ['changes the view', () => userEvent.press(screen.getByRole('radio', { name: fr.game.chart }))],
    [
      'opens a round’s menu',
      async () => {
        await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(2) }));
        await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(2) }));
      },
    ],
    ['starts to finish the game', () => userEvent.press(screen.getByRole('button', { name: fr.game.finish }))],
  ])('goes when the player %s', async (_action, perform) => {
    const id = await openGame(1);
    await saveRound(id);

    await perform();

    expect(banner(2)).toBeNull();
  });
});
