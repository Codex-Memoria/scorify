import type { StateCreator } from 'zustand';
import type { PlayerId } from '@/domain/game/ids';
import { comparePlayerNames } from '@/domain/game/order';
import type { Player } from '@/domain/game/types';

/** The registered players, in name order. */
export interface PlayersSlice {
  readonly players: readonly Player[];
  /** Adds `player`, or replaces the one with its id, keeping the name order. */
  putPlayer(player: Player): void;
  removePlayer(id: PlayerId): void;
}

/** Builds the players slice of the app's store. */
export const createPlayersSlice: StateCreator<PlayersSlice> = (set) => ({
  players: [],
  putPlayer: (player) => set((s) => ({ players: [...s.players.filter((p) => p.id !== player.id), player].sort(comparePlayerNames) })),
  removePlayer: (id) => set((s) => ({ players: s.players.filter((p) => p.id !== id) })),
});
