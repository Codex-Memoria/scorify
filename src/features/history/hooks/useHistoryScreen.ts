import { useState } from 'react';
import { useRouter } from 'expo-router';
import { isFinished } from '@/domain/game/lifecycle';
import { leaderOf } from '@/domain/game/scoring';
import type { Game, Participant } from '@/domain/game/types';
import type { HistorySelection } from '@/features/history/hooks/useHistorySelection';
import { useHistorySelection } from '@/features/history/hooks/useHistorySelection';
import type { HistoryFilter } from '@/features/history/utils/historyFilter';
import { filterGames, historyChoices, isFiltering, NO_FILTER } from '@/features/history/utils/historyFilter';
import type { HistoryGroupKey } from '@/features/history/utils/historyFilterGroups';
import { chooseHistoryFilter, historyFilterGroups } from '@/features/history/utils/historyFilterGroups';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useNowMs } from '@/hooks/useNowMs';
import { useLiveGames, usePlayers } from '@/store/selectors';
import type { FilterModel } from '@/lib/filterGroups';

/** A game of the history with what its row shows besides it: its leader, once a round is played. */
export interface HistoryEntry {
  readonly game: Game;
  readonly leader: Participant | undefined;
}

/** A section of the history list: the games in progress, or the finished ones. */
export interface HistorySection {
  readonly key: 'running' | 'finished';
  readonly title: string;
  readonly data: readonly HistoryEntry[];
  /** The top section sits right under the header; the next one is spaced from it. */
  readonly first: boolean;
  /**
   * Why the finished section is empty: no game finished yet, the filters left out the finished ones
   * while a game in progress passes, or they keep no game at all.
   */
  readonly empty: 'noGames' | 'noMatch' | 'nothingMatches' | undefined;
}

/** What the history screen shows. */
export interface HistoryOverview {
  readonly sections: readonly HistorySection[];
  /** Offered once there is a game to narrow down. */
  readonly filters: FilterModel<HistoryGroupKey> | undefined;
  /** Shows every game again. */
  readonly clearFilters: () => void;
  /** The header's line: how many games are finished, and out of how many when the filters keep only some. */
  readonly summary: string;
  /** The time each game is dated against. */
  readonly nowMs: number;
  /** Opens a game in progress, or a finished game's results. */
  readonly open: (game: Game) => void;
  /** The games in progress selected to be deleted. */
  readonly selection: HistorySelection;
}

/** The games the filters keep, by status. */
interface ShownGames {
  readonly running: readonly Game[];
  readonly finished: readonly Game[];
}

/**
 * Reads the games into the history's sections: those in progress, when any pass the filters, then
 * the finished ones that do. The filters narrow both sections, and offer the games and players of both.
 */
export function useHistoryScreen(): HistoryOverview {
  const tr = useT();
  const router = useRouter();
  const games = useLiveGames();
  const allPlayers = usePlayers();
  const nowMs = useNowMs();
  const [filter, setFilter] = useState<HistoryFilter>(NO_FILTER);
  const running = games.filter((g) => g.status === 'running');
  const finished = games.filter(isFinished);
  const choices = historyChoices(games);
  const byId = new Map(allPlayers.map((p) => [p.id, p]));
  // A deleted player's games stay, but the player is no longer offered.
  const players = choices.playerIds.flatMap((id) => byId.get(id) ?? []);
  const filters: FilterModel<HistoryGroupKey> = {
    groups: historyFilterGroups(tr, filter, { games: choices.games, players }),
    choose: (group, optionKey) => setFilter((f) => chooseHistoryFilter(f, { group, optionKey }, choices.games)),
  };
  const shownRunning = filterGames(running, filter, nowMs);
  const shownFinished = filterGames(finished, filter, nowMs);
  const selection = useHistorySelection(shownRunning);
  const isNothingKept = games.length > 0 && shownRunning.length + shownFinished.length === 0;
  const empty = finishedEmptiness(shownFinished.length, isNothingKept, finished.length > 0);
  const summary =
    isFiltering(filter) && finished.length > 0
      ? tr.history.finishedCountOf(shownFinished.length, finished.length)
      : tr.history.finishedCount(finished.length);
  const open = (game: Game) => router.push(game.status === 'finished' ? `/game/${game.id}/end` : `/game/${game.id}`);
  return {
    sections: historySections({ running: shownRunning, finished: shownFinished }, empty, tr),
    filters: games.length > 0 ? filters : undefined,
    clearFilters: () => setFilter(NO_FILTER),
    summary,
    nowMs,
    open,
    selection,
  };
}

/** Why no finished game shows: the filters keep no game at all, they left out the finished ones, or there is none to show. */
function finishedEmptiness(shownCount: number, isNothingKept: boolean, hasFinished: boolean): HistorySection['empty'] {
  if (shownCount > 0) return undefined;
  if (isNothingKept) return 'nothingMatches';
  return hasFinished ? 'noMatch' : 'noGames';
}

/**
 * The finished section always shows, empty or not, so the screen can say why it is empty, and is the
 * only one when the filters leave no game in progress.
 */
function historySections({ running, finished }: Readonly<ShownGames>, empty: HistorySection['empty'], tr: Dict): HistorySection[] {
  const finishedSection: Omit<HistorySection, 'first'> = { key: 'finished', title: tr.history.finished, data: finished.map(entryOf), empty };
  if (running.length === 0) return [{ ...finishedSection, first: true }];
  return [
    { key: 'running', title: tr.history.running, data: running.map(entryOf), first: true, empty: undefined },
    { ...finishedSection, first: false },
  ];
}

function entryOf(game: Game): HistoryEntry {
  return { game, leader: leaderOf(game) };
}
