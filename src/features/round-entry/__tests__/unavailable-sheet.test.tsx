import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import BeloteSheet from '@/features/round-entry/belote/screens/BeloteSheetScreen';
import RoundSheet from '@/features/round-entry/screens/RoundSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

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
