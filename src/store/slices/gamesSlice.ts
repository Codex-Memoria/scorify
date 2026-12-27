import type { StateCreator } from 'zustand';
import type { GameId } from '@/domain/game/ids';
import { compareGameStarts } from '@/domain/game/order';
import type { Game, RemovedRound } from '@/domain/game/types';

/** Every game, running or finished, newest first, and the round deleted last that can still be put back. */
export interface GamesSlice {
  readonly games: readonly Game[];
  /** The round the player just deleted, whichever screen they were on; none once they moved on. */
  readonly removedRound: RemovedRound | undefined;
  /** Adds `game`, or replaces the one with its id, keeping the newest first. */
  putGame(game: Game): void;
  /** As `putGame`, and in the same update sets the round that can be put back, none to drop it. */
  putGameWithRemovedRound(game: Game, removedRound: RemovedRound | undefined): void;
  /** Drops the round that can be put back when it is this game's. */
  clearRemovedRound(gameId: GameId): void;
  removeGame(id: GameId): void;
}

/** Builds the games slice of the app's store. */
export const createGamesSlice: StateCreator<GamesSlice> = (set) => ({
  games: [],
  removedRound: undefined,
  putGame: (game) => set((s) => ({ games: withGame(s.games, game) })),
  putGameWithRemovedRound: (game, removedRound) => set((s) => ({ games: withGame(s.games, game), removedRound })),
  // Returns the state itself when it holds none of this game's: screens dismiss at every action, which then notifies no one.
  clearRemovedRound: (gameId) => set((s) => (s.removedRound?.gameId === gameId ? { removedRound: undefined } : s)),
  removeGame: (id) => set((s) => ({ games: s.games.filter((g) => g.id !== id), removedRound: exceptGame(s.removedRound, id) })),
});

/** The round to put back, none when it is `gameId`'s. */
function exceptGame(removed: RemovedRound | undefined, gameId: GameId): RemovedRound | undefined {
  return removed?.gameId === gameId ? undefined : removed;
}

/** `games` with `game` added or replacing its id's, newest first. */
function withGame(games: readonly Game[], game: Game): readonly Game[] {
  return [game, ...games.filter((g) => g.id !== game.id)].sort(compareGameStarts);
}
