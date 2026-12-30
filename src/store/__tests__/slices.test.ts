import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Player, RemovedRound } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { createAppStore } from '@/store/store';
import { toGameId, toPlayerId, toTemplateId } from '@/domain/game/ids';

const aPlayer = (id: string, name: string): Player => ({ id: toPlayerId(id), name, avatar: 'superhero', createdAt: 0 });
const aGameAt = (id: string, startedAt: number): Game => aGame({ id: toGameId(id), startedAt });

describe('games slice', () => {
  describe('the round to put back', () => {
    const removed: RemovedRound = { gameId: toGameId('g'), round: { index: 1, scores: {} } };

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
  });
});

describe('app slice', () => {
  it('starts not ready, then takes every domain at once', () => {
    const store = createAppStore();
    expect(store.getState().ready).toBe(false);

    store.getState().hydrate({ players: [aPlayer('a', 'Ana')], templates: [], games: [aGameAt('g', 1)] });

    expect(store.getState()).toMatchObject({ ready: true, players: [{ name: 'Ana' }], games: [{ id: 'g' }] });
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
