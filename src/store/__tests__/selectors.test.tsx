import { describe, expect, it } from '@jest/globals';
import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import type { AvatarId } from '@/domain/avatars/avatars';
import type { GameId } from '@/domain/game/ids';
import { toGameId, toPlayerId } from '@/domain/game/ids';
import type { Game, Player, RemovedRound } from '@/domain/game/types';
import { useLiveGame, useLiveGames, useRemovedRoundOf } from '@/store/selectors';
import { StoreProvider } from '@/store/StoreProvider';
import { aGame } from '@/test/aGame';
import { required } from '@/test/required';
import { createTestApp } from '@/test/testApp';

const aPlayer = (id: string, name: string, avatar: AvatarId): Player => ({ id: toPlayerId(id), name, avatar, createdAt: 0 });

/** A ready store holding `players` and the default test game (seats a and b are the players pa and pb, c a guest), read through `hook`. */
async function renderWithStore<T>(hook: () => T, players: readonly Player[], games: readonly Game[] = [aGame()]) {
  const { store } = createTestApp();
  store.getState().hydrate({ players, templates: [], games });
  const wrapper = ({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element => (
    <StoreProvider store={store}>{children}</StoreProvider>
  );
  const { result } = await renderHook(hook, { wrapper });
  return { store, result };
}

const GAME_ID = toGameId('g');

describe('useLiveGame', () => {
  it('rebuilds only the game that changed, and gives one game to every reader', async () => {
    const other = aGame({ id: toGameId('other') });
    const { store, result } = await renderWithStore(
      () => ({ one: useLiveGame(GAME_ID), all: useLiveGames() }),
      [aPlayer('pa', 'Ana', 'wizard'), aPlayer('pb', 'Ben', 'alien')],
      [aGame(), other]
    );
    const liveOf = (id: GameId): Game =>
      required(
        result.current.all.find((g) => g.id === id),
        'the live game'
      );
    await act(async () => store.getState().putPlayer(aPlayer('pa', 'Ana', 'astronaut')));
    const [oneBefore, otherBefore] = [liveOf(GAME_ID), liveOf(other.id)];

    await act(async () => store.getState().putGame(aGame({ rounds: [{ a: 10, b: 4 }] })));

    expect(liveOf(other.id)).toBe(otherBefore);
    expect(liveOf(GAME_ID)).not.toBe(oneBefore);
    expect(result.current.one).toBe(liveOf(GAME_ID));
  });
});

describe('useRemovedRoundOf', () => {
  const removed: RemovedRound = { gameId: GAME_ID, round: { index: 1, scores: {} } };

  it('gives the round deleted from its own game only', async () => {
    const { store, result } = await renderWithStore(
      () => ({ own: useRemovedRoundOf(GAME_ID), other: useRemovedRoundOf(toGameId('other')), none: useRemovedRoundOf(undefined) }),
      []
    );

    await act(async () => store.getState().putGameWithRemovedRound(aGame(), removed));

    expect(result.current).toEqual({ own: removed.round, other: undefined, none: undefined });
  });
});
