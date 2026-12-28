import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import WinsSheet from '@/features/round-entry/wins/screens/WinsSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import { atLargestText } from '@/test/atLargestText';
import { hostChildren } from '@/test/hostElements';
import { required } from '@/test/required';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { classic } from '@/theme/themes';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import type { ParticipantId } from '@/domain/game/ids';
import type { Game, Rules } from '@/domain/game/types';

/** A win counter game for `names`, the route pointing at it. */
async function startGame(names: readonly string[], rules: Partial<Rules> = {}): Promise<Game> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Uno No Mercy',
    rules: { ...QUICK_RULES, calculator: 'wins', ...rules },
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  return game;
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Wins sheet', () => {
  it('gives the round’s winner a win, and shows who leads', async () => {
    const game = await startGame(['Alice', 'Bruno', 'Chloé', 'David']);
    const [alice, bruno, chloe, david] = seatIdsOf(game, 4);
    for (const winner of [alice, alice, chloe, alice, bruno, chloe]) {
      await testApp().services.games.submitRound(game.id, { [alice]: 0, [bruno]: 0, [chloe]: 0, [david]: 0, [winner]: 1 });
    }
    await renderApp(<WinsSheet />);
    expect(screen.getByText('Touche le gagnant.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Bruno, 1 victoire' }));
    expect(screen.getByText('Bruno gagne la manche.')).toBeOnTheScreen();
    expect(screen.getByText('3 victoires · en tête')).toBeOnTheScreen();

    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la manche' })));
    const totals = (id: ParticipantId) =>
      testApp()
        .store.getState()
        .games[0]?.rounds.reduce((sum, r) => sum + (r.scores[id] ?? 0), 0);
    expect([alice, bruno, chloe, david].map(totals)).toEqual([3, 2, 2, 0]);
  });

  it('asks before the win that ends the game, naming the winner, and ends it once confirmed', async () => {
    await startGame(['Alice', 'Bruno'], { targetScore: 1 });
    await renderApp(<WinsSheet />);
    await userEvent.press(screen.getByRole('radio', { name: 'Bruno, 0 victoire' }));
    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));

    expect((await endConfirmation()).getByText('Bruno gagne avec 1.')).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('gives a name its own line, under the avatar and the wins, at the largest text size', async () => {
    atLargestText();
    await startGame(['Alexandra', 'Bruno']);
    await renderApp(<WinsSheet />);

    const row = screen.getByRole('radio', { name: 'Alexandra, 0 victoire' });
    const [firstLine] = hostChildren(row);

    expect(within(required(firstLine, 'the first line')).queryByText('Alexandra')).not.toBeOnTheScreen();
    expect(within(row).getByText('Alexandra')).toBeOnTheScreen();
  });

  it('goes to the same round in free entry from the link under the title', async () => {
    const game = await startGame(['Alice', 'Bruno']);
    await renderApp(<WinsSheet />);

    await userEvent.press(screen.getByRole('button', { name: 'Saisir les scores à la main' }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).not.toHaveBeenCalled();
  });

  it('fills the chosen winner’s row and swaps the colours of its +1 badge so it shows on the fill', async () => {
    await startGame(['Alice', 'Bruno']);
    await renderInTheme('classic', <WinsSheet />);

    await userEvent.press(screen.getByRole('radio', { name: 'Bruno, 0 victoire' }));
    const chosen = screen.getByRole('radio', { checked: true });

    expect(chosen).toHaveStyle({ backgroundColor: classic.colors.selected.bg });
    expect(within(chosen).getByText('Bruno')).toHaveStyle({ color: classic.colors.selected.fg });
    expect(within(chosen).getByText('+1')).toHaveStyle({ color: classic.colors.selected.bg });
  });
});
