import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { EndScreenModel, EndScreenState } from '@/features/play/hooks/useEndScreen';
import { useEndScreen } from '@/features/play/hooks/useEndScreen';
import { TestProviders } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';

beforeEach(async () => {
  resetApp();
  resetRouter();
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben, cleo] = seatIdsOf(game, 3);
  await services.games.submitRound(game.id, { [ana]: 30, [ben]: 10, [cleo]: 5 });
  await services.games.finish(game.id);
  setParams({ id: game.id });
});

function finished(screen: EndScreenState): EndScreenModel {
  if (screen.kind !== 'finished') throw new Error(`The game of the route is ${screen.kind}`);
  return screen;
}

describe('useEndScreen', () => {
  it('names the winner and lists the seats for the podium, in ranking order', async () => {
    const { result } = await renderHook(() => useEndScreen({ current: null }), { wrapper: TestProviders });

    expect(finished(result.current).winners.map((r) => r.participant.guestName)).toEqual(['Ana']);
    expect(finished(result.current).podium.map((e) => e.row.participant.guestName)).toEqual(['Ana', 'Ben', 'Cléo']);
  });

  it('says the game is missing once deleted', async () => {
    setParams({ id: 'nope' });

    const { result } = await renderHook(() => useEndScreen({ current: null }), { wrapper: TestProviders });

    expect(result.current).toEqual({ kind: 'missing' });
  });

  it('tells a game still running apart from a missing one', async () => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: QUICK_RULES,
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    setParams({ id: game.id });

    const { result } = await renderHook(() => useEndScreen({ current: null }), { wrapper: TestProviders });

    expect(result.current).toEqual({ kind: 'running', gameId: game.id });
  });

  describe('once a correction undoes the end of the game', () => {
    /** A game of Ana and Ben that its target ended in two rounds, its end screen open. */
    async function targetGame() {
      const { services } = testApp();
      const game = await services.games.start({
        templateId: null,
        name: 'Skyjo',
        rules: { ...QUICK_RULES, targetScore: 100 },
        participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
      });
      const [ana, ben] = seatIdsOf(game, 2);
      await services.games.submitRound(game.id, { [ana]: 40, [ben]: 10 });
      await services.games.submitRound(game.id, { [ana]: 70, [ben]: 10 });
      setParams({ id: game.id });
      return game;
    }

    it('says the game plays on and why, for the game screen the player is sent back to', async () => {
      const game = await targetGame();
      const { result } = await renderHook(() => useEndScreen({ current: null }), { wrapper: TestProviders });

      await act(() => testApp().services.games.deleteRound(game.id, 2));

      expect(result.current).toEqual({ kind: 'running', gameId: game.id, reopened: 'target' });
    });

    it('says nothing of a game ended by hand that the player resumes', async () => {
      const { result } = await renderHook(() => useEndScreen({ current: null }), { wrapper: TestProviders });

      const { id } = finished(result.current).game;

      await act(() => finished(result.current).resume?.());

      await waitFor(() => expect(result.current.kind).toBe('running'));
      expect(result.current).toStrictEqual({ kind: 'running', gameId: id, reopened: undefined });
    });
  });
});
