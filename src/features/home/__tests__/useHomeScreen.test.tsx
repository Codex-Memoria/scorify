import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useHomeScreen } from '@/features/home/hooks/useHomeScreen';
import { TestProviders } from '@/test/render';
import { firstOf } from '@/test/required';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { withInsets } from '@/test/withInsets';
import { SPACE } from '@/theme/scale';

const guests = ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color }));

async function finishedGame(name: string): Promise<void> {
  const { games } = testApp().services;
  const game = await games.start({ templateId: null, name, rules: QUICK_RULES, participants: guests });
  const [ana, ben] = firstOf(game.participants, 2, 'seats');
  await games.submitRound(game.id, { [ana.id]: 10, [ben.id]: 0 });
  await games.finish(game.id);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useHomeScreen', () => {
  it('shows nothing in progress and no results on a new install', async () => {
    const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });

    expect(result.current).toMatchObject({ running: undefined, recent: [] });
  });

  it('clears the status bar above the header', async () => {
    const statusBarPt = 44;
    const Insets = withInsets({ top: statusBarPt });

    const { result } = await renderHook(() => useHomeScreen(), {
      wrapper: ({ children }) => (
        <TestProviders>
          <Insets>{children}</Insets>
        </TestProviders>
      ),
    });

    expect(result.current.headerPaddingTopPt).toBe(statusBarPt + SPACE.lg);
  });

  it('keeps the game in progress apart from the last three results', async () => {
    const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });

    await act(async () => {
      for (const name of ['Skyjo', 'Uno', 'Tarot', 'Yams']) await finishedGame(name);
      await testApp().services.games.start({ templateId: null, name: 'Belote', rules: QUICK_RULES, participants: guests });
    });

    expect(result.current.running?.name).toBe('Belote');
    expect(result.current.recent.map((r) => r.game.name)).toEqual(['Yams', 'Tarot', 'Uno']);
    expect(result.current.recent.map((r) => r.winner?.guestName)).toEqual(['Ana', 'Ana', 'Ana']);
  });

  it('opens a finished game on its results and the game in progress on its table', async () => {
    const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });
    await act(async () => {
      await finishedGame('Skyjo');
      await testApp().services.games.start({ templateId: null, name: 'Belote', rules: QUICK_RULES, participants: guests });
    });
    const [{ game: done }] = firstOf(result.current.recent, 1, 'recent games');
    const { running } = result.current;

    result.current.openResults(done);
    if (running) result.current.openGame(running);

    expect(router.push.mock.calls).toEqual([[`/game/${done.id}/end`], [`/game/${running?.id}`]]);
  });

  it('offers the last game played again only while no game is in progress', async () => {
    const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });
    await act(() => finishedGame('Skyjo'));
    expect(result.current.replay?.name).toBe('Skyjo');

    await act(() => testApp().services.games.start({ templateId: null, name: 'Uno', rules: QUICK_RULES, participants: guests }));

    expect(result.current.replay).toBeUndefined();
  });

  describe('with registered players at the last game', () => {
    async function finishedGameOfRegisteredPlayers(): Promise<PlayerId> {
      const { games, players } = testApp().services;
      const ana = await players.save({ name: 'Ana', avatar: 'superhero' });
      const ben = await players.save({ name: 'Ben', avatar: 'alien' });
      const seats = [ana, ben].map(({ id }, color) => ({ playerId: id, color }));
      const game = await games.start({ templateId: null, name: 'Skyjo', rules: QUICK_RULES, participants: seats });
      const [anaSeat, benSeat] = firstOf(game.participants, 2, 'seats');
      await games.submitRound(game.id, { [anaSeat.id]: 10, [benSeat.id]: 0 });
      await games.finish(game.id);
      return ben.id;
    }

    it('offers the last game again while they are all registered', async () => {
      const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });

      await act(finishedGameOfRegisteredPlayers);

      expect(result.current.replay?.name).toBe('Skyjo');
    });

    it('withdraws the offer once one of them is deleted', async () => {
      const { result } = await renderHook(() => useHomeScreen(), { wrapper: TestProviders });
      const benId = await act(finishedGameOfRegisteredPlayers);

      await act(() => testApp().services.players.delete(benId));

      expect(result.current.replay).toBeUndefined();
    });
  });
});
