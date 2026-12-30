import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useSubmitRound } from '@/features/round-entry/hooks/useSubmitRound';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { aDeal } from '@/test/aDeal';
import { TestProviders } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';

async function startGame(rules: Rules = QUICK_RULES) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Test',
    rules,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  return { game, scores: { [ana]: 10, [ben]: 5 } };
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('saving a round from a sheet', () => {
  it('takes the next round once a sheet kept open has saved the last one', async () => {
    const { game, scores } = await startGame();
    const { result } = await renderHook(() => useSubmitRound(game.id, { stayOpen: true }), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));
    await waitFor(() => expect(result.current.saving).toBe(false));
    await act(async () => result.current.submit(scores));

    await waitFor(() => expect(testApp().store.getState().games[0]?.rounds).toHaveLength(2));
    expect(router.back).not.toHaveBeenCalled();
  });

  it('clicks for a round the game’s own screen saves, and buzzes a success for the one that ends the game', async () => {
    const { game, scores } = await startGame({ ...QUICK_RULES, targetScore: 20 });
    const { result } = await renderHook(() => useSubmitRound(game.id, { closeOnSave: false }), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));
    await waitFor(() => expect(result.current.saving).toBe(false));
    await act(async () => result.current.submit(scores));

    await waitFor(() => expect(testApp().haptics.felt).toEqual(['selection', 'success']));
  });
});

describe('saving a Belote deal from a sheet', () => {
  /** A Belote game of Ana and Ben whose first round is a deal of `first` card points, and the deal of Ana taking `points`. */
  async function dealtGame(first: number) {
    const { game } = await startGame({ ...QUICK_RULES, calculator: 'belote' });
    const [ana] = seatIdsOf(game, 1);
    await testApp().services.games.submitDeal(game.id, aDeal({ taker: ana, takerPoints: first }));
    return { game, deal: (points: number) => aDeal({ taker: ana, takerPoints: points }) };
  }

  it('saves the deal as a new round, buzzes, and closes the sheet', async () => {
    const { game, deal } = await dealtGame(100);
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });

    await act(async () => result.current.submitDeal(deal(90)));

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(
      testApp()
        .store.getState()
        .games[0]?.rounds.map((round) => round.deal?.takerPoints)
    ).toEqual([100, 90]);
    expect(testApp().haptics.felt).toEqual(['success']);
  });
});
