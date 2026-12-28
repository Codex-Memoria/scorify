import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import { RoundRemovedBanner } from '@/components/RoundRemovedBanner';
import type { RemovedRoundModel } from '@/hooks/useRemovedRound';
import GameScreen from '@/features/play/screens/GameScreen';
import { appendDeal } from '@/domain/game/dealRounds';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, GameRound } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { aDeal } from '@/test/aDeal';
import { heardAnnouncements, openDialogs } from '@/test/a11y';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const POINTS = [10, 20, 30];

/** A game of Ana and Ben with one round of each of `POINTS` played, opened on the game screen with the rounds detail open. */
async function openGame(): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  for (const points of POINTS) await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, points])));
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(3) }));
  return game.id;
}

const roundsOf = (id: GameId): readonly GameRound[] =>
  required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === id),
    'the game'
  ).rounds;

const banner = (round: number) => screen.queryByLabelText(fr.roundWords.round.removed(round));

/** Deletes round `index` from its menu, the way a player does. */
async function deleteRound(index: number): Promise<void> {
  await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(index) }));
  await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round removed banner', () => {
  it('deletes the round at once, with no question, and tells it in a banner', async () => {
    const id = await openGame();

    await deleteRound(2);

    expect(roundsOf(id).map((r) => r.index)).toEqual([1, 2]);
    expect(screen.queryByRole('button', { name: fr.common.delete })).toBeNull();
    expect(openDialogs(screen)).toEqual([]);
    expect(banner(2)).toBeOnTheScreen();
  });

  it('is told as a polite text, with its undo as a button of its own', async () => {
    const said = heardAnnouncements();
    await openGame();

    await deleteRound(2);

    const removed = required(banner(2), 'the banner');
    expect(removed).toHaveProp('accessibilityRole', 'text');
    expect(removed).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(said).toContain(fr.roundWords.round.removed(2));
    expect(within(removed).queryByRole('button')).toBeNull();
    expect(screen.getByRole('button', { name: fr.rounds.restore })).toBeOnTheScreen();
  });

  it('puts the exact round back at its place when the player undoes', async () => {
    const id = await openGame();
    const before = roundsOf(id);
    await deleteRound(2);

    await userEvent.press(screen.getByRole('button', { name: fr.rounds.restore }));

    expect(roundsOf(id)).toEqual(before);
    expect(banner(2)).toBeNull();
  });

  it('does not tell the round put back as one just saved', async () => {
    const id = await openGame();
    await deleteRound(3);

    await userEvent.press(screen.getByRole('button', { name: fr.rounds.restore }));

    expect(roundsOf(id)).toHaveLength(3);
    expect(screen.queryByText(/enregistré$/)).toBeNull();
  });

  it('stays however long the player waits, there being no timer', async () => {
    await openGame();
    await deleteRound(2);

    await act(() => jest.advanceTimersByTime(10 * 60 * 1000));

    expect(banner(2)).toBeOnTheScreen();
  });

  it('goes when the player opens the next round', async () => {
    await openGame();
    await deleteRound(2);

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.title(3) }));

    expect(banner(2)).toBeNull();
    expect(router.push).toHaveBeenCalled();
  });

  it('goes when the player opens the menu', async () => {
    await openGame();
    await deleteRound(2);

    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));

    expect(banner(2)).toBeNull();
  });

  it('offers nothing for a deleted round that no longer fits among the rounds, and does not fail', async () => {
    const id = await openGame();
    await deleteRound(2);
    const { store } = testApp();
    const game = required(
      store.getState().games.find((g) => g.id === id),
      'the game'
    );

    await act(() => store.getState().putGame({ ...game, rounds: [] }));

    expect(banner(2)).toBeNull();
  });

  it('gives way to the banner of the next round deleted', async () => {
    await openGame();
    await deleteRound(2);

    await deleteRound(1);

    expect(banner(2)).toBeNull();
    expect(banner(1)).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: fr.rounds.restore })).toHaveLength(1);
  });
});

describe('round removed banner of a Belote game', () => {
  /** A Belote game of two seats whose deals took 81 then 100 points, the second one deleted, opened on its screen. */
  async function openDeletedDeal(): Promise<Game> {
    const { services } = testApp();
    const started = await services.games.start({
      templateId: null,
      name: 'Belote',
      rules: { ...QUICK_RULES, calculator: 'belote' },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [ana] = seatIdsOf(started, 1);
    await services.games.submitDeal(started.id, aDeal({ taker: ana, takerPoints: 81 }));
    await services.games.submitDeal(started.id, aDeal({ taker: ana, takerPoints: 100 }));
    await services.games.deleteRound(started.id, 2);
    setParams({ id: started.id });
    await renderApp(<GameScreen />);
    return started;
  }

  it('offers the deleted deal back while the deals after it would hold', async () => {
    await openDeletedDeal();

    expect(screen.getByRole('button', { name: fr.rounds.restore })).toBeOnTheScreen();
  });

  it('does not offer it back once a deal played since would no longer hold what it scores', async () => {
    const game = await openDeletedDeal();
    const [ana] = seatIdsOf(game, 1);
    const { store } = testApp();
    const since = required(
      store.getState().games.find((g) => g.id === game.id),
      'the game'
    );

    // Written to the store alone, as a change that does not go through the service would leave it.
    await act(() => store.getState().putGame({ ...since, rounds: appendDeal(since, aDeal({ taker: ana, takerPoints: 90 })) }));

    expect(screen.queryByRole('button', { name: fr.rounds.restore })).not.toBeOnTheScreen();
  });
});

describe('round removed banner given its model', () => {
  const removed = (shown: number | undefined): RemovedRoundModel => ({ shown, restoring: false, restore: () => {}, dismiss: () => {} });

  it('renders nothing while no round is deleted', async () => {
    const { toJSON } = await renderApp(<></>);
    const bare = toJSON();
    await screen.unmount();

    await renderApp(<RoundRemovedBanner removed={removed(undefined)} rules={{ calculator: 'finishOrder' }} />);

    expect(screen.toJSON()).toEqual(bare);
  });

  it('tells the order was deleted, not a round, and offers to put it back', async () => {
    await renderApp(<RoundRemovedBanner removed={removed(1)} rules={{ calculator: 'finishOrder' }} />);

    expect(screen.getByLabelText(fr.finishOrder.removed)).toBeOnTheScreen();
    expect(screen.queryByLabelText(fr.roundWords.round.removed(1))).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.rounds.restore })).toBeOnTheScreen();
  });
});
