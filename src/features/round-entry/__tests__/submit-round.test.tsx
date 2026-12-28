import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, waitFor } from '@testing-library/react-native';
import { useSubmitRound } from '@/features/round-entry/hooks/useSubmitRound';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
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
  it('records one round from two taps that land before the sheet re-renders, and buzzes once', async () => {
    const { game, scores } = await startGame();
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });
    const { submit } = result.current;

    await act(async () => {
      submit(scores);
      submit(scores);
    });

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(1);
    expect(testApp().haptics.felt).toEqual(['success']);
  });

  it('takes the next round once a sheet kept open has saved the last one', async () => {
    const { game, scores } = await startGame();
    const { result } = await renderHook(() => useSubmitRound(game.id, { stayOpen: true }), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));
    await waitFor(() => expect(result.current.saving).toBe(false));
    await act(async () => result.current.submit(scores));

    await waitFor(() => expect(testApp().store.getState().games[0]?.rounds).toHaveLength(2));
    expect(router.back).not.toHaveBeenCalled();
  });

  it('closes a sheet kept open once the round it saves ends the game', async () => {
    const { game, scores } = await startGame({ ...QUICK_RULES, targetScore: 10 });
    const { result } = await renderHook(() => useSubmitRound(game.id, { stayOpen: true }), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  });

  it('goes back nowhere once the game’s own screen has saved a round that ends the game', async () => {
    const { game, scores } = await startGame({ ...QUICK_RULES, targetScore: 10 });
    const { result } = await renderHook(() => useSubmitRound(game.id, { closeOnSave: false }), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));

    await waitFor(() => expect(testApp().store.getState().games[0]?.status).toBe('finished'));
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

  it('says a round could not be saved, keeps the sheet open and lets it try again', async () => {
    const { game, scores } = await startGame();
    const { db } = testApp();
    const saveGame = db.saveGame;
    db.saveGame = () => Promise.reject(new Error('disk full'));
    const saved: string[] = [];
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores, {}, () => saved.push('first')));
    expect(await screen.findByText(fr.roundWords.round.saveFailed)).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
    db.saveGame = saveGame;
    await waitFor(() => expect(result.current.saving).toBe(false));
    await act(async () => result.current.submit(scores, {}, () => saved.push('retry')));

    await waitFor(() => expect(saved).toEqual(['retry']));
    expect(testApp().errorLog.count()).toBe(1);
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(1);
  });

  it('names the round as its game does when it cannot be saved', async () => {
    const { game, scores } = await startGame({ ...QUICK_RULES, calculator: 'petanque' });
    testApp().db.saveGame = () => Promise.reject(new Error('disk full'));
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });

    await act(async () => result.current.submit(scores));

    expect(await screen.findByText(fr.roundWords.mene.saveFailed)).toBeOnTheScreen();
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

  it('saves the deal in place of round `replaceIndex`', async () => {
    const { game, deal } = await dealtGame(100);
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });

    await act(async () => result.current.submitDeal(deal(90), 1));

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(
      testApp()
        .store.getState()
        .games[0]?.rounds.map((round) => round.deal?.takerPoints)
    ).toEqual([90]);
  });

  it('says why a round cannot be replaced by the deal, keeps the sheet open and changes nothing', async () => {
    const { game, deal } = await dealtGame(81);
    await testApp().services.games.submitDeal(game.id, deal(100));
    const { result } = await renderHook(() => useSubmitRound(game.id), { wrapper: TestProviders });

    await act(async () => result.current.submitDeal(deal(100), 1));

    expect(await screen.findByText(fr.errors.dealLitigeTaken)).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
    expect(
      testApp()
        .store.getState()
        .games[0]?.rounds.map((round) => round.deal?.takerPoints)
    ).toEqual([81, 100]);
  });
});
