import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import BeloteSheet from '@/features/round-entry/belote/screens/BeloteSheetScreen';
import RoundSheet from '@/features/round-entry/screens/RoundSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { scoreFieldOf } from '@/test/roundSheet';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

/** A Belote of two teams, one deal played, then ended by hand. */
async function finishedGame(): Promise<Game> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Belote',
    rules: { ...QUICK_RULES, calculator: 'belote' },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [a]: 100, [b]: 62 });
  await services.games.finish(game.id);
  return game;
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('unavailable entry sheet', () => {
  it('says the game is gone and closes by its button', async () => {
    setParams({ id: 'gone' });
    await renderApp(<RoundSheet />);

    expect(screen.getByText(fr.game.missing)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('takes no new round in a finished game and says where its rounds are corrected', async () => {
    const game = await finishedGame();
    setParams({ id: game.id });
    await renderApp(<RoundSheet />);

    expect(screen.getByText(fr.roundWords.round.finishedSheet)).toBeOnTheScreen();
  });

  it('takes no deal on a calculator sheet once the game is finished', async () => {
    const game = await finishedGame();
    setParams({ id: game.id });
    await renderApp(<BeloteSheet />);

    expect(screen.getByText(fr.roundWords.round.finishedSheet)).toBeOnTheScreen();
  });

  it('still corrects a round of a finished game', async () => {
    const game = await finishedGame();
    setParams({ id: game.id, edit: '1' });
    await renderApp(<RoundSheet />);

    expect(scoreFieldOf('Ana')).toBeOnTheScreen();
    expect(screen.queryByText(fr.roundWords.round.finishedSheet)).not.toBeOnTheScreen();
  });

  it('takes no points typed by hand for a finish order, new round or correction, whose sheet is the order', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Uno',
      rules: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [a, b] = seatIdsOf(game, 2);
    await testApp().services.games.submitRound(game.id, { [a]: 1, [b]: 0 });
    setParams({ id: game.id, edit: '1' });
    await renderApp(<RoundSheet />);

    expect(screen.getByText(fr.game.wrongSheet)).toBeOnTheScreen();
  });

  it('says a game of three cannot use a two-team sheet, and closes by its button', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Belote',
      rules: { ...QUICK_RULES, calculator: 'belote' },
      participants: ['Ana', 'Ben', 'Cléa'].map((guestName, color) => ({ guestName, color })),
    });
    setParams({ id: game.id });
    await renderApp(<BeloteSheet />);

    expect(screen.getByText(fr.game.wrongSheet)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
