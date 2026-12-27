import { describe, expect, it } from '@jest/globals';
import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import type { AvatarId } from '@/domain/avatars/avatars';
import { avatarPlace } from '@/domain/avatars/avatars';
import type { GameId } from '@/domain/game/ids';
import { toGameId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, GameTemplate, Player, RemovedRound } from '@/domain/game/types';
import { HAPTICS } from '@/domain/preferences';
import {
  useIsConsentNoted,
  useIsReady,
  useLiveGame,
  useLiveGames,
  useParticipantNamer,
  usePlayer,
  usePlayers,
  usePreferenceValue,
  useRemovedRoundOf,
  useTemplate,
  useTemplates,
  useTemplatesByPlays,
  useUnreadableRecords,
} from '@/store/selectors';
import { createAppStore } from '@/store/store';
import { StoreProvider, useAppState } from '@/store/StoreProvider';
import { aGame } from '@/test/aGame';
import { firstOf, required } from '@/test/required';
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

const aTemplate = (id: string, name: string, createdAt: number): GameTemplate => ({ ...QUICK_RULES, id: toTemplateId(id), name, createdAt });

describe('the state of the app', () => {
  it('is not ready until the data is loaded', async () => {
    const store = createAppStore();
    const { result } = await renderHook(useIsReady, {
      wrapper: ({ children }: Readonly<{ children: React.ReactNode }>) => <StoreProvider store={store}>{children}</StoreProvider>,
    });
    expect(result.current).toBe(false);

    await act(async () => store.getState().hydrate({ players: [], templates: [], games: [] }));

    expect(result.current).toBe(true);
  });

  it('counts the records left out at the start, and gives a preference once it is set', async () => {
    const { store, result } = await renderWithStore(() => ({ unreadable: useUnreadableRecords(), haptics: usePreferenceValue(HAPTICS.key) }), []);
    expect(result.current).toEqual({ unreadable: 0, haptics: undefined });

    await act(async () => {
      store.getState().setUnreadableRecords(2);
      store.getState().setPreference(HAPTICS.key, 'off');
    });

    expect(result.current).toEqual({ unreadable: 2, haptics: 'off' });
  });
});

describe('the note after the consent question', () => {
  it('shows once the answer is taken, until it is closed', async () => {
    const { store, result } = await renderWithStore(useIsConsentNoted, []);
    expect(result.current).toBe(false);

    await act(async () => store.getState().setConsentNoted(true));

    expect(result.current).toBe(true);
  });
});

describe('the players', () => {
  it('come in name order, or one by its id until it is deleted', async () => {
    const ana = aPlayer('pa', 'Ana', 'wizard');
    const ben = aPlayer('pb', 'Ben', 'alien');
    const { store, result } = await renderWithStore(() => ({ all: usePlayers(), one: usePlayer(ana.id), none: usePlayer(undefined) }), [ben, ana]);
    expect(result.current).toEqual({ all: [ana, ben], one: ana, none: undefined });

    await act(async () => store.getState().removePlayer(ana.id));

    expect(result.current).toEqual({ all: [ben], one: undefined, none: undefined });
  });
});

describe('the saved games', () => {
  it('come in the order they were added, one by its id, or the most played first', async () => {
    const skyjo = aTemplate('t1', 'Skyjo', 1);
    const uno = aTemplate('t2', 'Uno', 2);
    const { store, result } = await renderWithStore(
      () => ({ all: useTemplates(), one: useTemplate(uno.id), none: useTemplate(null), byPlays: useTemplatesByPlays() }),
      [],
      [aGame({ templateId: uno.id })]
    );

    await act(async () => {
      store.getState().putTemplate(uno);
      store.getState().putTemplate(skyjo);
    });

    expect(result.current).toMatchObject({ all: [skyjo, uno], one: uno, none: undefined });
    expect(result.current.byPlays.map(({ template, plays }) => [template.name, plays])).toEqual([
      ['Uno', 1],
      ['Skyjo', 0],
    ]);
  });
});

describe('useLiveGame', () => {
  it('colours the seats of registered players by their current avatar, and follows an avatar change', async () => {
    const { store, result } = await renderWithStore(() => useLiveGame(GAME_ID), [aPlayer('pa', 'Ana', 'wizard'), aPlayer('pb', 'Ben', 'alien')]);
    const colorsOfSeats = (): readonly number[] => required(result.current, 'the game').participants.map((seat) => seat.color);

    expect(colorsOfSeats()).toEqual([avatarPlace('wizard'), avatarPlace('alien'), 2]);
    await act(async () => store.getState().putPlayer(aPlayer('pa', 'Ana', 'astronaut')));

    expect(colorsOfSeats()).toEqual([avatarPlace('astronaut'), avatarPlace('alien'), 2]);
  });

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

  it('is undefined for a game that is not there', async () => {
    const { result } = await renderWithStore(() => useLiveGame(toGameId('missing')), []);

    expect(result.current).toBeUndefined();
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

describe('useParticipantNamer', () => {
  it('names a seat by its player, its guest name, or the label for a player deleted since', async () => {
    const { result } = await renderWithStore(() => useParticipantNamer('Deleted'), [aPlayer('pa', 'Ana', 'wizard')]);
    const [anaSeat, deletedSeat, guestSeat] = firstOf(aGame().participants, 3, 'the seats');

    expect([anaSeat, deletedSeat, guestSeat].map((seat) => result.current(seat))).toEqual(['Ana', 'Deleted', 'Max']);
  });
});

describe('useAppState', () => {
  it('says what is missing when a view reads the state without its provider', async () => {
    await expect(renderHook(() => useAppState((state) => state.ready))).rejects.toThrow('useAppState needs a StoreProvider above it');
  });
});
