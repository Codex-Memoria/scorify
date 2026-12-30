import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import GameScreen from '@/features/play/screens/GameScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { playFinishOrder } from '@/test/finishOrderGame';
import { renderApp } from '@/test/render';
import { redirected, resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

/** A game of Ana and Ben that its target ended at round 2, or that the player ended by hand after round 2. */
async function playedGame(name: string, ending: 'target' | 'hand'): Promise<Game> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name,
    rules: { ...QUICK_RULES, targetScore: 100 },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: 40, [ben]: 10 });
  await services.games.submitRound(game.id, { [ana]: ending === 'target' ? 70 : 20, [ben]: 10 });
  if (ending === 'hand') await services.games.finish(game.id);
  return game;
}

const statusOf = (id: GameId): string | undefined =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id)?.status;

const banner = (round: number) => screen.queryByLabelText(fr.roundWords.round.removed(round));
const restore = () => screen.queryByRole('button', { name: fr.rounds.restore });

/** Deletes round `index` from the rounds tab of the end screen, the way a player does. */
async function deleteFromEndScreen(index: number): Promise<void> {
  await userEvent.press(screen.getByRole('radio', { name: fr.end.scores }));
  await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(index) }));
  await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(index) }));
  await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the order of a finish order deleted from the end screen', () => {
  it('stays offered on the board the game reopens to, and ends the game again when put back', async () => {
    const game = await playFinishOrder(['Ana', 'Ben']);
    setParams({ id: game.id });
    const end = await renderApp(<EndScreen />);
    await userEvent.press(screen.getByRole('radio', { name: fr.end.scores }));
    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.detail }));
    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.actionsA11y }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]', params: { id: game.id, reopened: 'rule' } }));
    await end.unmount();
    setParams({ id: game.id, reopened: 'rule' });
    await renderApp(<GameScreen />);
    expect(screen.getByLabelText(fr.finishOrder.removed)).toBeOnTheScreen();
    redirected.mockClear();

    await userEvent.press(screen.getByRole('button', { name: fr.rounds.restore }));

    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]/end', params: { id: game.id } }));
    expect(statusOf(game.id)).toBe('finished');
  });
});

describe('a round deleted from a screen the player then leaves', () => {
  it('is not carried to the game when the player plays on a game ended by hand', async () => {
    const game = await playedGame('Skyjo', 'hand');
    setParams({ id: game.id });
    const end = await renderApp(<EndScreen />);
    await deleteFromEndScreen(2);
    expect(banner(2)).toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: fr.end.resume }));
    await waitFor(() => expect(statusOf(game.id)).toBe('running'));
    await end.unmount();
    await renderApp(<GameScreen />);

    expect(banner(2)).toBeNull();
    expect(restore()).toBeNull();
  });
});

describe('a round deleted from the game screen that ends the game', () => {
  it('stays offered on the end screen the player is sent to', async () => {
    const { services } = testApp();
    const game = await services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: { ...QUICK_RULES, targetScore: 100 },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [ana, ben] = seatIdsOf(game, 2);
    for (const points of [90, -40, 10]) await services.games.submitRound(game.id, { [ana]: points, [ben]: 0 });
    setParams({ id: game.id });
    const board = await renderApp(<GameScreen />);
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(3) }));

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(2) }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]/end', params: { id: game.id } }));
    await board.unmount();
    await renderApp(<EndScreen />);

    expect(statusOf(game.id)).toBe('finished');
    expect(banner(2)).toBeOnTheScreen();
    expect(restore()).toBeOnTheScreen();
  });
});
