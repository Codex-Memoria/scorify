import { DomainError } from '@/domain/errors';
import type { PlayerId } from '@/domain/game/ids';
import { toPlayerId } from '@/domain/game/ids';
import { sameName } from '@/domain/game/playerNames';
import type { AvatarId } from '@/domain/avatars/avatars';
import type { Player } from '@/domain/game/types';
import { createQueue } from '@/lib/queue';
import type { AppDatabase } from '@/services/ports';
import type { AppStore } from '@/store/store';

/** A player to save, new when `id` is unset. */
export interface PlayerInput {
  readonly id?: PlayerId;
  readonly name: string;
  readonly avatar: AvatarId;
}

/** The registered players. */
export interface PlayersService {
  /**
   * Saves a player, one save at a time so two saves at once cannot both take a free name.
   * @throws DomainError `nameRequired` for a blank name, `nameTaken` for a name another player has.
   */
  save(input: PlayerInput): Promise<Player>;
  /** Deletes a player; games keep their seats, shown under a fallback name. */
  delete(id: PlayerId): Promise<void>;
}

/** What the players service is built from. */
export interface PlayersServiceDeps {
  readonly db: Pick<AppDatabase, 'savePlayer' | 'deletePlayer'>;
  readonly store: AppStore;
  readonly nowMs: () => number;
  readonly newId: () => string;
}

/** Builds the players service; each change is saved before the store shows it. */
export function createPlayersService({ db, store, nowMs, newId }: PlayersServiceDeps): PlayersService {
  const newPlayerId = (): PlayerId => toPlayerId(newId());
  // One change at a time: each starts after the one before, so it sees the name that one took, and a
  // deletion waits for a save of the same player rather than being undone by it.
  const serialized = createQueue();

  const write = async ({ id, name, avatar }: PlayerInput): Promise<Player> => {
    const { players } = store.getState();
    const trimmed = checkedName(name, id, players);
    const existing = id ? players.find((p) => p.id === id) : undefined;
    const player: Player = existing ? { ...existing, name: trimmed, avatar } : { id: id ?? newPlayerId(), name: trimmed, avatar, createdAt: nowMs() };
    await db.savePlayer(player);
    store.getState().putPlayer(player);
    return player;
  };

  return {
    save: (input) => serialized(() => write(input)),
    delete: (id) =>
      serialized(async () => {
        await db.deletePlayer(id);
        store.getState().removePlayer(id);
      }),
  };
}

/** The name to save, trimmed, unless it is blank or another player's name whatever the case. */
function checkedName(name: string, id: PlayerId | undefined, players: readonly Player[]): string {
  const trimmed = name.trim();
  if (!trimmed) throw new DomainError('nameRequired');
  const taken = players.some((p) => p.id !== id && sameName(p.name, trimmed));
  if (taken) throw new DomainError('nameTaken');
  return trimmed;
}
