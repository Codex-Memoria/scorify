import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameId } from '@/domain/game/ids';
import fr from '@/i18n/fr';
import { useUndoLastRound } from '@/hooks/useUndoLastRound';
import { TestProviders } from '@/test/render';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';
import { roundUndoQuestion } from '@/utils/undoQuestion';

beforeEach(() => {
  resetApp();
});

async function gameWithTwoRounds(): Promise<GameId> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Belote',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b] = seatIdsOf(game, 2);
  await testApp().services.games.submitRound(game.id, { [a]: 10, [b]: 4 });
  await testApp().services.games.submitRound(game.id, { [a]: 2, [b]: 8 });
  return game.id;
}

const roundsOf = (id: GameId) =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id)?.rounds.length;

describe('useUndoLastRound', () => {
  it('keeps every round when the question is cancelled', async () => {
    const id = await gameWithTwoRounds();
    const { result } = await renderHook(() => useUndoLastRound(id, roundUndoQuestion(fr.roundWords.round, 2)), { wrapper: TestProviders });

    await act(async () => result.current());
    await userEvent.press(await screen.findByRole('button', { name: fr.common.cancel }));

    expect(roundsOf(id)).toBe(2);
  });
});
