import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Player, RemovedRound } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { createAppStore } from '@/store/store';
import { toGameId, toPlayerId, toTemplateId } from '@/domain/game/ids';

const aPlayer = (id: string, name: string): Player => ({ id: toPlayerId(id), name, avatar: 'superhero', createdAt: 0 });
const aGameAt = (id: string, startedAt: number): Game => aGame({ id: toGameId(id), startedAt });

describe('players slice', () => {
  it('keeps the players in name order as they are added and renamed', () => {
    const store = createAppStore();

    store.getState().putPlayer(aPlayer('z', 'Zoé'));
    store.getState().putPlayer(aPlayer('a', 'Ana'));
    store.getState().putPlayer(aPlayer('z', 'Ali'));

    expect(store.getState().players.map((p) => p.name)).toEqual(['Ali', 'Ana']);
  });

  it('removes a player by id', () => {
    const store = createAppStore();
    store.getState().putPlayer(aPlayer('a', 'Ana'));
    store.getState().putPlayer(aPlayer('b', 'Ben'));

    store.getState().removePlayer(toPlayerId('b'));

    expect(store.getState().players).toEqual([aPlayer('a', 'Ana')]);
  });
});

describe('games slice', () => {
  it('keeps the newest game first and removes one by id', () => {
    const store = createAppStore();

    store.getState().putGame(aGameAt('old', 1));
    store.getState().putGame(aGameAt('new', 2));
    store.getState().putGame(aGameAt('gone', 3));
    store.getState().removeGame(toGameId('gone'));

    expect(store.getState().games.map((g) => g.id)).toEqual(['new', 'old']);
  });

  describe('the round to put back', () => {
    const removed: RemovedRound = { gameId: toGameId('g'), round: { index: 1, scores: {} } };

    it('is set with its game in one update, so no one sees the game without it', () => {
      const store = createAppStore();
      const seen: boolean[] = [];
      store.subscribe((state) => seen.push(state.removedRound !== undefined && state.games.length === 1));

      store.getState().putGameWithRemovedRound(aGameAt('g', 1), removed);

      expect(seen).toEqual([true]);
    });

    it('is dropped for its own game only', () => {
      const store = createAppStore();
      store.getState().putGameWithRemovedRound(aGameAt('g', 1), removed);

      store.getState().clearRemovedRound(toGameId('other'));
      expect(store.getState().removedRound).toEqual(removed);
      store.getState().clearRemovedRound(toGameId('g'));

      expect(store.getState().removedRound).toBeUndefined();
    });

    it('notifies no one when there is none of the game to drop', () => {
      const store = createAppStore();
      store.getState().putGame(aGameAt('g', 1));
      let notified = 0;
      store.subscribe(() => notified++);

      store.getState().clearRemovedRound(toGameId('g'));

      expect(notified).toBe(0);
    });

    it('goes with its game, and stays when another goes', () => {
      const store = createAppStore();
      store.getState().putGame(aGameAt('other', 2));
      store.getState().putGameWithRemovedRound(aGameAt('g', 1), removed);

      store.getState().removeGame(toGameId('other'));
      expect(store.getState().removedRound).toEqual(removed);
      store.getState().removeGame(toGameId('g'));

      expect(store.getState().removedRound).toBeUndefined();
    });

    it('is left alone by saving a game, and dropped when the data is replaced', () => {
      const store = createAppStore();
      store.getState().putGameWithRemovedRound(aGameAt('g', 1), removed);

      store.getState().putGame(aGameAt('g', 1));
      expect(store.getState().removedRound).toEqual(removed);
      store.getState().hydrate({ players: [], templates: [], games: [aGameAt('g', 1)] });

      expect(store.getState().removedRound).toBeUndefined();
    });
  });
});

describe('templates slice', () => {
  it('adds a template at the end, keeps an edited one in its place and removes one', () => {
    const store = createAppStore();
    const template = { ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', createdAt: 1 };

    store.getState().putTemplate(template);
    store.getState().putTemplate({ ...template, id: toTemplateId('t2'), name: 'Uno', createdAt: 2 });
    store.getState().putTemplate({ ...template, id: toTemplateId('t3'), name: 'Yams', createdAt: 3 });
    store.getState().putTemplate({ ...template, name: 'Skyjo Action' });
    store.getState().removeTemplate(toTemplateId('t3'));

    expect(store.getState().templates.map((t) => t.name)).toEqual(['Skyjo Action', 'Uno']);
  });
});

describe('app slice', () => {
  it('starts not ready, then takes every domain at once', () => {
    const store = createAppStore();
    expect(store.getState().ready).toBe(false);

    store.getState().hydrate({ players: [aPlayer('a', 'Ana')], templates: [], games: [aGameAt('g', 1)] });

    expect(store.getState()).toMatchObject({ ready: true, players: [{ name: 'Ana' }], games: [{ id: 'g' }] });
  });

  it('keeps each display preference set, and replaces one set again', () => {
    const store = createAppStore();

    store.getState().setPreference('haptics', 'off');
    store.getState().setPreference('keepScreenOn', 'on');
    store.getState().setPreference('haptics', 'on');

    expect(store.getState().preferences).toEqual({ haptics: 'on', keepScreenOn: 'on' });
  });

  it('lists what it takes in the same order as the setters, whatever order it came in', () => {
    const store = createAppStore();
    const template = (id: string, createdAt: number) => ({ ...QUICK_RULES, id: toTemplateId(id), name: id, createdAt });

    store.getState().hydrate({
      players: [aPlayer('z', 'Zoé'), aPlayer('e', 'Émile'), aPlayer('a', 'adam')],
      templates: [template('late', 2), template('early', 1)],
      games: [aGameAt('old', 1), aGameAt('new', 2)],
    });

    const state = store.getState();
    expect(state.players.map((p) => p.name)).toEqual(['adam', 'Émile', 'Zoé']);
    expect(state.templates.map((t) => t.id)).toEqual(['early', 'late']);
    expect(state.games.map((g) => g.id)).toEqual(['new', 'old']);
  });
});
