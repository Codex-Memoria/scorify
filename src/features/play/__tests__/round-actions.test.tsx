import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { molkkyState, throwScores } from '@/domain/rulesets/molkky/molkky';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { openDialogs } from '@/test/a11y';
import { aDeal } from '@/test/aDeal';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));

const gameOf = (id: GameId): Game | undefined =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id);

/** Draws the score sheet of the game `id` as the store holds it. */
async function openSheet(id: GameId): Promise<void> {
  await renderApp(<ScoreSheetOf game={required(gameOf(id), 'started game')} />);
  // The rounds are folded under the standings until their detail is opened.
  await userEvent.press(screen.getByRole('button', { name: /^Détail/ }));
}

/** A quick game of two guests with two rounds played, its sheet on screen. */
async function quickGame(): Promise<GameId> {
  const { games } = testApp().services;
  const game = await games.start({ templateId: null, name: 'Skyjo', rules: QUICK_RULES, participants: guests });
  for (const points of [10, 20]) await games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, points])));
  await openSheet(game.id);
  return game.id;
}

/** A Mölkky game with one throw, its sheet on screen. */
async function molkkyGame(): Promise<GameId> {
  const { games } = testApp().services;
  const game = await games.start({ templateId: null, name: 'Mölkky', rules: { ...QUICK_RULES, calculator: 'molkky' }, participants: guests });
  const ids = seatIdsOf(game, 2);
  const [ana] = ids;
  const molkky = { by: ana, pins: [5] };
  await games.submitRound(game.id, throwScores({ ids, state: molkkyState(ids, []), throwing: molkky }), { molkky });
  await openSheet(game.id);
  return game.id;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('round actions on the score sheet', () => {
  it('deletes a round at once and renumbers the next one', async () => {
    const id = await quickGame();

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(gameOf(id)?.rounds).toHaveLength(1));
    const [left] = gameOf(id)?.rounds ?? [];
    expect(left?.index).toBe(1);
    expect(Object.values(left?.scores ?? {})).toEqual([20, 20]);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('opens the round entry on the round chosen for editing', async () => {
    const id = await quickGame();

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(2) }));
    await userEvent.press(await screen.findByRole('button', { name: fr.rounds.editShort }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id, edit: '2' } });
  });

  it('goes straight to the correction of a Belote deal that held points, with no deletion to choose', async () => {
    const { games } = testApp().services;
    const game = await games.start({ templateId: null, name: 'Belote', rules: { ...QUICK_RULES, calculator: 'belote' }, participants: guests });
    const [ana, ben] = seatIdsOf(game, 2);
    await games.submitRound(game.id, { [ana]: 0, [ben]: 81 }, { held: 81 });
    await games.submitRound(game.id, { [ana]: 100, [ben]: 62 });
    await openSheet(game.id);

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id, edit: '1' } }));
    expect(openDialogs(screen)).toEqual([]);
    expect(gameOf(game.id)?.rounds).toHaveLength(2);
  });

  describe('of a Belote game played on its deal sheet', () => {
    /** A Belote game of two seats whose rounds are the deals of Ana taking `points`, and its score sheet. */
    async function dealtGame(...points: readonly number[]): Promise<Game> {
      const { games } = testApp().services;
      const game = await games.start({ templateId: null, name: 'Belote', rules: { ...QUICK_RULES, calculator: 'belote' }, participants: guests });
      const [ana] = seatIdsOf(game, 1);
      for (const takerPoints of points) await games.submitDeal(game.id, aDeal({ taker: ana, takerPoints }));
      await openSheet(game.id);

      return game;
    }

    it('opens the deal sheet on the round chosen for editing', async () => {
      const game = await dealtGame(100, 90);

      await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(2) }));
      await userEvent.press(await screen.findByRole('button', { name: fr.rounds.editShort }));

      expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/belote', params: { id: game.id, edit: '2' } });
    });

    it('opens free entry, not the deal sheet, on a litige that a later deal took', async () => {
      const game = await dealtGame(81, 100);

      await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));

      await waitFor(() => expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id, edit: '1' } }));
    });
  });

  it('opens the order sheet, not free entry, to correct the places of a finish order', async () => {
    const { games } = testApp().services;
    const game = await games.start({
      templateId: null,
      name: 'Uno',
      rules: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false },
      participants: guests,
    });
    const [ana, ben] = seatIdsOf(game, 2);
    await games.submitRound(game.id, { [ana]: 1, [ben]: 0 });
    await openSheet(game.id);

    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.actionsA11y }));
    await userEvent.press(await screen.findByRole('button', { name: fr.rounds.editShort }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/game/[id]/finish-order', params: { id: game.id, edit: '1' } });
  });

  it('only offers to delete a Mölkky throw, its scores following from the pins, and never on a bare tap', async () => {
    const id = await molkkyGame();

    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));

    expect(await screen.findByRole('button', { name: fr.common.delete })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.rounds.editShort })).not.toBeOnTheScreen();
    expect(gameOf(id)?.rounds).toHaveLength(1);

    await userEvent.press(screen.getByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(gameOf(id)?.rounds).toHaveLength(0));
  });
});
