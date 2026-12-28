import { toPlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';
import type { HistoryFilter, HistoryGameChoice, HistoryPeriod } from '@/features/history/utils/historyFilter';
import { HISTORY_PERIODS } from '@/features/history/utils/historyFilter';
import type { Dict } from '@/i18n';
import type { FilterGroup, FilterOption } from '@/lib/filterGroups';

/** The history's filters, as the filter sheet names them. */
export type HistoryGroupKey = 'period' | 'game' | 'player';

/** The games and the registered players the filter sheet offers. */
interface OfferedChoices {
  readonly games: readonly HistoryGameChoice[];
  readonly players: readonly Player[];
}

/** One tap in the filter sheet: the group, and the option chosen in it, none for « all ». */
interface SheetChoice {
  readonly group: HistoryGroupKey;
  readonly optionKey: string | undefined;
}

/**
 * The groups of the history filter sheet: the period, then the game and the player once there are two
 * to tell apart. A group whose filter is in force stays, so the filter can still be lifted.
 */
export function historyFilterGroups(tr: Dict, filter: Readonly<HistoryFilter>, offered: Readonly<OfferedChoices>): FilterGroup<HistoryGroupKey>[] {
  const { games, players } = offered;
  const groups = [periodGroup(tr, filter.period)];
  if (games.length > 1 || filter.game !== undefined) groups.push(gameGroup(tr, filter.game, games));
  if (players.length > 1 || filter.playerId !== undefined) groups.push(playerGroup(tr, filter, players));
  return groups;
}

/**
 * The filter after a choice in a group; an undefined option lifts that group's filter, as does a game
 * `games` no longer offers.
 */
export function chooseHistoryFilter(
  filter: Readonly<HistoryFilter>,
  { group, optionKey }: Readonly<SheetChoice>,
  games: readonly HistoryGameChoice[]
): HistoryFilter {
  switch (group) {
    case 'period':
      return { ...filter, period: HISTORY_PERIODS.find((period) => period === optionKey) ?? 'all' };
    case 'game':
      return { ...filter, game: games.find((choice) => choice.gameKey === optionKey) };
    case 'player':
      return { ...filter, playerId: optionKey === undefined ? undefined : toPlayerId(optionKey) };
  }
}

function periodGroup(tr: Dict, period: HistoryPeriod): FilterGroup<HistoryGroupKey> {
  const options = HISTORY_PERIODS.filter((p) => p !== 'all').map((p) => ({ key: p, label: tr.history.periods[p] }));
  return {
    key: 'period',
    label: tr.history.periodGroup,
    allLabel: tr.history.periods.all,
    options,
    selected: options.find((option) => option.key === period),
  };
}

function gameGroup(tr: Dict, chosen: HistoryGameChoice | undefined, games: readonly HistoryGameChoice[]): FilterGroup<HistoryGroupKey> {
  const options = games.map(optionOf);
  // The last game of a choice can be deleted while it is in force: it keeps the name it was chosen under.
  const selected = chosen && (options.find((option) => option.key === chosen.gameKey) ?? optionOf(chosen));
  return { key: 'game', label: tr.history.gameGroup, allLabel: tr.history.allGames, options, selected };
}

function optionOf({ gameKey, name }: HistoryGameChoice): FilterOption {
  return { key: gameKey, label: name };
}

function playerGroup(tr: Dict, { playerId }: Readonly<HistoryFilter>, players: readonly Player[]): FilterGroup<HistoryGroupKey> {
  const options = players.map((player): FilterOption => ({ key: player.id, label: player.name }));
  // A deleted player's games stay, so the filter can outlive the player's name.
  const deleted: FilterOption | undefined = playerId === undefined ? undefined : { key: playerId, label: tr.common.deletedPlayer };
  const selected = options.find((option) => option.key === playerId) ?? deleted;
  return { key: 'player', label: tr.history.playerGroup, allLabel: tr.history.allPlayers, options, selected };
}
