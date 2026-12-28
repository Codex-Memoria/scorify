import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import type { PlayerId } from '@/domain/game/ids';
import type { Game, Player } from '@/domain/game/types';
import { finishedGamesByPlayer } from '@/domain/stats/playerGames';
import type { PlayerStats } from '@/domain/stats/stats';
import { playerStats } from '@/domain/stats/stats';
import { useAction } from '@/hooks/useAction';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useLiveGames, usePlayers } from '@/store/selectors';
import { useDialogs } from '@/ui/feedback/useDialogs';
import { matchesQuery } from '@/lib/text';

/** A registered player as the Players tab lists them, with their record over finished games. */
export interface PlayerListing {
  readonly player: Player;
  readonly stats: PlayerStats;
}

/** What the Players tab shows, and the actions its rows and header offer. */
export interface PlayersScreenState {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  /** The players whose name contains the query, in the store's order. */
  readonly listings: readonly PlayerListing[];
  readonly registeredCount: number;
  readonly add: () => void;
  readonly open: (player: Player) => void;
  readonly edit: (player: Player) => void;
  /** Asks before deleting the player, then deletes them; a deletion that fails is told to the user. */
  readonly confirmDelete: (player: Player) => void;
}

/** The Players tab's search, its listed players and their actions (decision 0007). */
export function usePlayersScreen(): PlayersScreenState {
  const tr = useT();
  const dialogs = useDialogs();
  const router = useRouter();
  const players = usePlayers();
  const games = useLiveGames();
  const { delete: deletePlayer } = useServices().players;
  const [query, setQuery] = useState('');
  // Memoized by hand: the React Compiler puts the stats in the same scope as the filter, which would
  // redo them on every keystroke.
  const everyone = useMemo(() => withStats(players, finishedGamesByPlayer(games)), [players, games]);
  const listings = matching(everyone, query);

  // Guarded: a double tap would ask twice.
  const [confirmDelete] = useAction(async (player: Player) => {
    if (await dialogs.confirm(tr.players.deleteTitle(player.name), tr.players.deleteBody, tr.common.delete)) await deletePlayer(player.id);
  });

  return {
    query,
    setQuery,
    listings,
    registeredCount: players.length,
    add: () => router.push('/players/edit'),
    open: (player) => router.push({ pathname: '/players/[id]', params: { id: player.id } }),
    edit: (player) => router.push({ pathname: '/players/edit', params: { id: player.id } }),
    confirmDelete,
  };
}

/** Every player with their stats. */
function withStats(players: readonly Player[], gamesByPlayer: ReadonlyMap<PlayerId, readonly Game[]>): readonly PlayerListing[] {
  return players.map((player) => ({ player, stats: playerStats(gamesByPlayer.get(player.id) ?? [], player.id) }));
}

/** The listings whose player name contains `query`, ignoring case and accents. */
function matching(listings: readonly PlayerListing[], query: string): readonly PlayerListing[] {
  return listings.filter(({ player }) => matchesQuery(player.name, query));
}
