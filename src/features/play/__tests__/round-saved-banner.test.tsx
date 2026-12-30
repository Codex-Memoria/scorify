import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import GameScreen from '@/features/play/screens/GameScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

/** A game of Ana and Ben with `rounds` played, opened on the game screen. */
async function openGame(rounds: number): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  for (let r = 0; r < rounds; r++) await services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p) => [p.id, 10])));
  setParams({ id: game.id });
  await renderApp(<GameScreen />);
  return game.id;
}

/** Saves one more round of 10 each, as a sheet closing over the game screen does. */
async function saveRound(id: GameId): Promise<void> {
  const game = testApp()
    .store.getState()
    .games.find((g) => g.id === id);
  if (!game) throw new Error('The game is gone');
  await act(() => testApp().services.games.submitRound(id, Object.fromEntries(game.participants.map((p) => [p.id, 10]))));
}

const banner = (round: number) => screen.queryByLabelText(fr.roundWords.round.saved(round));

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round saved banner', () => {
  it('gives way to the round it tells of next', async () => {
    const id = await openGame(1);
    await saveRound(id);

    await saveRound(id);

    expect(banner(2)).toBeNull();
    expect(banner(3)).toBeOnTheScreen();
  });
});
