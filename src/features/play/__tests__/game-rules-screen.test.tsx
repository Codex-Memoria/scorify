import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import GameRulesScreen from '@/features/play/screens/GameRulesScreen';
import fr from '@/i18n/fr';
import { doubleTap, renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

interface AGameOnScreen {
  readonly rules?: Partial<Rules>;
  readonly names?: readonly string[];
  /** The points of the only round played, seat by seat. */
  readonly points?: readonly number[];
}

/** Opens the rules of a quick game, a round played when `points` are given. */
async function openRules({ rules = {}, names = ['Ana', 'Ben'], points }: Readonly<AGameOnScreen> = {}): Promise<Game> {
  const { games } = testApp().services;
  const participants = names.map((guestName, color) => ({ guestName, color }));
  const game = await games.start({ templateId: null, name: 'Test', rules: { ...QUICK_RULES, ...rules }, participants });
  if (points) await games.submitRound(game.id, Object.fromEntries(seatIdsOf(game, points.length).map((id, i) => [id, points[i] ?? 0])));
  setParams({ id: game.id });
  await renderApp(<GameRulesScreen />);

  return game;
}

const press = (name: string): Promise<void> => userEvent.press(screen.getByRole('button', { name }));
const saved = (id: Game['id']): Game =>
  required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === id),
    'the game'
  );

describe('the rules of a running game', () => {
  it('are all open before its first score, and saved on the button', async () => {
    const game = await openRules();

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.lowestShort }));
    await press(fr.common.save);

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(saved(game.id).rulesSnapshot.winCondition).toBe('lowest');
  });

  it('are its target and round limit alone once a round is played, and say why the others are not there', async () => {
    const game = await openRules({ rules: { targetScore: 100 }, points: [55, 20] });

    expect(screen.queryByText(fr.newGame.whoWins)).not.toBeOnTheScreen();
    expect(screen.getByText(fr.gameRules.fixed)).toBeOnTheScreen();
    await press(fr.newGame.targetUp);
    await press(fr.common.save);

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(saved(game.id)).toMatchObject({ status: 'running', rulesSnapshot: { targetScore: 110 } });
  });

  it('move the target two steps on two quick presses', async () => {
    const game = await openRules({ rules: { targetScore: 200 }, points: [55, 20] });

    await doubleTap(screen.getByRole('button', { name: fr.newGame.targetUp }));
    await press(fr.common.save);

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(saved(game.id).rulesSnapshot.targetScore).toBe(300);
  });

  it('warn that a target someone is already at ends the game, which saving then does', async () => {
    const game = await openRules({ rules: { targetScore: 60 }, points: [55, 20] });
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();

    await press(fr.newGame.targetDown);

    expect(screen.getByText(fr.gameRules.targetReached)).toBeOnTheScreen();
    expect(screen.getByText(/Ana : 55\./)).toBeOnTheScreen();
    await press(fr.gameRules.saveAndEnd);

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(saved(game.id)).toMatchObject({ status: 'finished', endReason: 'target' });
  });

  it('are left as they were by the cancel action', async () => {
    const game = await openRules({ rules: { targetScore: 100 }, points: [55, 20] });

    await press(fr.newGame.targetUp);
    await press(fr.common.cancel);

    expect(router.back).toHaveBeenCalled();
    expect(saved(game.id).rulesSnapshot.targetScore).toBe(100);
  });

  it('cannot be saved while the table is too small for them, and say so', async () => {
    await openRules({ names: ['Ana'] });

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingFinishOrder }));

    expect(screen.getByRole('button', { name: fr.common.labelled(fr.common.save, fr.newGame.tooFew(2)) })).toBeDisabled();
  });

  it('take an expansion the table forgot at the launch', async () => {
    const entry = required(getCatalogGame('harmonies'), 'Harmonies');
    const { games } = testApp().services;
    const game = await games.startFromCatalog(entry, 'fr', { name: 'Harmonies', rules: entry.rules, participants: [{ guestName: 'Ana', color: 0 }] });
    setParams({ id: game.id });
    await renderApp(<GameRulesScreen />);

    await userEvent.press(screen.getByRole('switch'));
    await press(fr.common.save);

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(saved(game.id).rulesSnapshot.sheetLines?.length).toBeGreaterThan(entry.rules.sheetLines?.length ?? 0);
  });
});
