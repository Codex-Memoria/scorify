import { titlesOnSave } from '@/domain/awards/awardTitles';
import { DomainError } from '@/domain/errors';
import type { GameId } from '@/domain/game/ids';
import { isFinished } from '@/domain/game/lifecycle';
import type { Game, RemovedRound } from '@/domain/game/types';
import type { GamesServiceDeps } from './createGamesService';

/** What every use case of the games service works with: its dependencies, and the game records over them. */
export interface GameContext extends GamesServiceDeps {
  /** @throws DomainError `gameNotFound` when the game is gone. */
  requireGame(id: GameId): Game;
  /**
   * Saves `next`, a finished one with the titles `titlesOnSave` gives it, then shows it. `removal` also sets, in
   * the same update, the round that can be put back, none to drop it: a screen never sees one without the other.
   */
  putGame(next: Game, removal?: Readonly<{ removedRound: RemovedRound | undefined }>): Promise<Game>;
}

/** The games service's context over `deps`: each change is saved before the store shows it. */
export function createGameContext(deps: GamesServiceDeps): GameContext {
  const { db, store, usage } = deps;
  const findGame = (id: GameId): Game | undefined => store.getState().games.find((g) => g.id === id);
  return {
    ...deps,
    requireGame: (id) => {
      const game = findGame(id);
      if (!game) throw new DomainError('gameNotFound');
      return game;
    },
    putGame: async (next, removal) => {
      const before = findGame(next.id);
      const game: Game = isFinished(next) ? { ...next, titles: titlesOnSave(next, before, store.getState().games) } : next;
      await db.saveGame(game);
      if (removal) store.getState().putGameWithRemovedRound(game, removal.removedRound);
      else store.getState().putGame(game);
      usage.reportGame(game, before);

      return game;
    },
  };
}

/** The patch that drops `gameId`'s deleted round from the offer to put it back, which the game written no longer fits (decision 0040). */
export function forgettingRemovedRound(store: GameContext['store'], gameId: GameId): { readonly removedRound: undefined } | undefined {
  return store.getState().removedRound?.gameId === gameId ? { removedRound: undefined } : undefined;
}
