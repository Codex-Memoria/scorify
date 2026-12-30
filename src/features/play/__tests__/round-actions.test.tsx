import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { molkkyState, throwScores } from '@/domain/rulesets/molkky/molkky';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { openDialogs } from '@/test/a11y';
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
