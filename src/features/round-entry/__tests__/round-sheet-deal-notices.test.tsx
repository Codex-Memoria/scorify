import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import type { Calculator, Game, Rules } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import RoundSheetScreen from '@/features/round-entry/screens/RoundSheetScreen';
import fr from '@/i18n/fr';
import { aDeal } from '@/test/aDeal';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { scoreFieldOf, storedGameOf } from '@/test/roundSheet';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

/** What a test sets on the game it opens in free entry. */
interface FreeEntryOptions {
  /** The card points of Ana, who takes each deal played on the deal sheet. */
  readonly points: readonly number[];
  /** The round the route asks to correct. */
  readonly edit?: number;
  /** Rounds typed by hand, played before the deals. */
  readonly typed?: number;
  /** Rules that changed since the deals were played, which the store holds as the game is opened. */
  readonly since?: Partial<Rules>;
  readonly calculator?: Calculator;
}

/** Plays a game of Ana and Ben, and opens free entry on it. */
async function openFreeEntry({ points, edit, typed = 0, since, calculator = 'belote' }: Readonly<FreeEntryOptions>): Promise<Game> {
  const { games } = testApp().services;
  const started = await games.start({
    templateId: null,
    name: 'Belote',
    rules: { ...QUICK_RULES, calculator },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(started, 2);
  for (let round = 0; round < typed; round++) await games.submitRound(started.id, { [ana]: 100, [ben]: 62 });
  for (const takerPoints of points) await games.submitDeal(started.id, aDeal({ taker: ana, takerPoints }));
  const played = required(storedGameOf(started), 'the game');
  if (since)
    testApp()
      .store.getState()
      .putGame({ ...played, rulesSnapshot: { ...played.rulesSnapshot, ...since } });
  setParams({ id: started.id, ...(edit === undefined ? {} : { edit: String(edit) }) });
  await renderApp(<RoundSheetScreen />);

  return played;
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('free entry opened on a round of a Belote game', () => {
  it('says why a round typed by hand is corrected here, and corrects it without error', async () => {
    const game = await openFreeEntry({ points: [100], typed: 1, edit: 1 });
    const [ana, ben] = seatIdsOf(game, 2);

    expect(screen.getByText(fr.errors.dealNoDeal)).toBeOnTheScreen();
    await fireEvent.changeText(scoreFieldOf('Ana'), '90');
    await fireEvent.changeText(scoreFieldOf('Ben'), '72');
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.saveEdit }));

    await waitFor(() => expect(storedGameOf(game)?.rounds[0]?.scores).toEqual({ [ana]: 90, [ben]: 72 }));
  });

  it('says that a litige a later deal took is corrected here', async () => {
    await openFreeEntry({ points: [81, 100], edit: 1 });

    expect(screen.getByText(fr.errors.dealLitigeTaken)).toBeOnTheScreen();
  });

  it('says that the rules changed since the deal, which keeps the score it was played with', async () => {
    await openFreeEntry({ points: [100], edit: 1, since: { belote: { roundToTen: true } } });

    expect(screen.getByText(fr.errors.dealDiverged)).toBeOnTheScreen();
  });

  it('says that correcting by hand takes the detail off a deal the deal sheet corrects, with no reason to be here', async () => {
    await openFreeEntry({ points: [100, 90], edit: 2 });

    expect(screen.getByText(fr.belote.dropsDeal)).toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.dealNoDeal)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.dealDiverged)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.dealLitigeTaken)).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.belote.dropsNextDeal(3))).not.toBeOnTheScreen();
  });

  it('says nothing of a deal for a new round', async () => {
    await openFreeEntry({ points: [100, 90] });

    expect(screen.queryByText(fr.belote.dropsDeal)).not.toBeOnTheScreen();
  });

  it('gives the reason alone for a round that has no deal to lose', async () => {
    await openFreeEntry({ points: [100], typed: 1, edit: 1 });

    expect(screen.queryByText(fr.belote.dropsDeal)).not.toBeOnTheScreen();
  });

  it('says nothing in a game that keeps no deal', async () => {
    await openFreeEntry({ points: [], typed: 1, edit: 1, calculator: 'wins' });

    expect(screen.queryByText(fr.errors.dealNoDeal)).not.toBeOnTheScreen();
  });

  describe('a round that holds the points of a litige', () => {
    it('warns, before the save, that the next deal loses its detail and keeps its scores', async () => {
      await openFreeEntry({ points: [81, 100], edit: 1 });

      expect(screen.getByText(fr.belote.dropsNextDeal(2))).toBeOnTheScreen();
    });

    it('does not warn when no deal follows it', async () => {
      await openFreeEntry({ points: [100, 81], edit: 2 });

      expect(screen.queryByText(fr.belote.dropsNextDeal(3))).not.toBeOnTheScreen();
    });

    it('is what the save does: the next round stays as it scores, without its deal', async () => {
      const game = await openFreeEntry({ points: [81, 100], edit: 1 });
      const [ana, ben] = seatIdsOf(game, 2);
      const next = required(storedGameOf(game)?.rounds[1], 'the next round');
      await fireEvent.changeText(scoreFieldOf('Ana'), '90');
      await fireEvent.changeText(scoreFieldOf('Ben'), '72');

      await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.saveEdit }));

      await waitFor(() => expect(storedGameOf(game)?.rounds[0]?.scores).toEqual({ [ana]: 90, [ben]: 72 }));
      expect(storedGameOf(game)?.rounds[1]).toEqual({ index: 2, scores: next.scores });
    });
  });
});
