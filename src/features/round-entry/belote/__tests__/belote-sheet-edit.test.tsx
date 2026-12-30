import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { DealRecord, Game } from '@/domain/game/types';
import EndScreen from '@/features/play/screens/EndScreen';
import BeloteSheet from '@/features/round-entry/belote/screens/BeloteSheetScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { aDeal } from '@/test/aDeal';
import { endConfirmation } from '@/test/endConfirmation';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { redirected, resetRouter, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { startTeamGame } from '@/test/startTeamGame';
import { resetApp, testApp } from '@/test/testApp';

/** The deals of a game's rounds, given the seats of « Nous » and « Eux ». */
type DealsOf = (us: ParticipantId, them: ParticipantId) => readonly DealRecord[];

/** Plays `dealsOf` in a game of `calculator` and opens the sheet that corrects round `edit`, over `under` when the screen below it is wanted. */
async function openEdit(
  calculator: 'belote' | 'coinche',
  dealsOf: DealsOf,
  edit: number,
  targetScore?: number,
  under?: React.JSX.Element
): Promise<Game> {
  const started = await startTeamGame(calculator, targetScore);
  const [us, them] = seatIdsOf(started, 2);
  for (const deal of dealsOf(us, them)) await testApp().services.games.submitDeal(started.id, deal);
  setParams({ id: started.id, edit: String(edit) });
  await renderApp(
    <>
      {under}
      <BeloteSheet />
    </>
  );

  return required(storedGame(started.id), 'the game');
}

const storedGame = (id: GameId): Game | undefined =>
  testApp()
    .store.getState()
    .games.find((game) => game.id === id);

pressOnFakeClock();

afterEach(() => {
  jest.restoreAllMocks();
});

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('Belote deal sheet correcting a round', () => {
  const played: DealsOf = (us, them) => [
    aDeal({ taker: us, takerPoints: 100 }),
    aDeal({ taker: them, takerPoints: 90, belotes: { [them]: 1 }, announced: { [us]: ['tierce'] } }),
    aDeal({ taker: us, takerPoints: 100 }),
  ];

  it('asks before a correction that takes a team to the target, and saves nothing until it is confirmed', async () => {
    const game = await openEdit('belote', (us) => [aDeal({ taker: us }), aDeal({ taker: us })], 1, 250);
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));

    await userEvent.press(screen.getByRole('button', { name: fr.belote.saveEdit }));

    expect((await endConfirmation()).getByText(/^Victoire : Nous/)).toBeOnTheScreen();
    expect(storedGame(game.id)).toMatchObject({ status: 'running', rounds: [{ deal: { capot: 'none' } }, {}] });
    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' }));
    await waitFor(() => expect(storedGame(game.id)).toMatchObject({ status: 'finished', endReason: 'target' }));
    expect(storedGame(game.id)?.rounds[0]?.deal?.capot).toBe('taker');
  });

  it('opens a finished game again when the correction leaves every team under the target, and the end screen below says why', async () => {
    const game = await openEdit('belote', (us) => [aDeal({ taker: us }), aDeal({ taker: us })], 2, 200, <EndScreen />);
    expect(game.status).toBe('finished');
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '90');

    await userEvent.press(screen.getByRole('button', { name: fr.belote.saveEdit }));

    await waitFor(() => expect(storedGame(game.id)?.status).toBe('running'));
    expect(storedGame(game.id)?.rounds[1]?.deal?.takerPoints).toBe(90);
    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]', params: { id: game.id, reopened: 'target' } }));
  });

  it('says why a link to a round it cannot reopen finds no sheet, in the reason the round is locked', async () => {
    await openEdit('belote', (us) => [aDeal({ taker: us, takerPoints: 81 }), aDeal({ taker: us })], 1);

    expect(screen.getByText(fr.errors.dealLitigeTaken)).toBeOnTheScreen();
    expect(screen.queryByText(fr.game.wrongSheet)).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.belote.saveEdit })).not.toBeOnTheScreen();
  });

  describe('a deal that makes a litige', () => {
    it('blocks the save as soon as the litige is entered on a round before the last, and says why', async () => {
      const said = heardAnnouncements();
      const game = await openEdit('belote', played, 2);
      expect(screen.queryByText(fr.errors.dealLitigeNotLast)).not.toBeOnTheScreen();

      await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '81');

      expect(screen.getByText(fr.errors.dealLitigeNotLast)).toBeOnTheScreen();
      const waiting = screen.getByRole('button', { name: fr.common.labelled(fr.belote.saveEdit, fr.errors.dealLitigeNotLast) });
      expect(waiting).toBeDisabled();
      await userEvent.press(waiting);
      expect(said).toContain(fr.errors.dealLitigeNotLast);
      expect(storedGame(game.id)?.rounds).toEqual(game.rounds);
    });
  });
});
