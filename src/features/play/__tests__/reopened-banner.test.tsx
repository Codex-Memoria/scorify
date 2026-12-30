import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

/** A game of Ana and Ben to 100 with one round played, opened on the game screen the way the end screen sends the player back to it. */
async function openGame(params: Readonly<Record<string, string>> = {}): Promise<void> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: { ...QUICK_RULES, targetScore: 100 },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id, ...params });
  await renderApp(<GameScreen />);
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('reopened game banner', () => {
  it('tells the rule whose end does not hold', async () => {
    await openGame({ reopened: 'rule' });

    expect(screen.getByLabelText(`${fr.end.reopenedTitle}. ${fr.end.reopenedRule}`)).toBeOnTheScreen();
  });
});
