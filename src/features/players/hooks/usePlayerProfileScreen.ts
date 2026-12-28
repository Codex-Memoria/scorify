import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import type { CollectedTitle } from '@/domain/awards/titleCollection';
import type { Title } from '@/domain/awards/awardTitles';
import { playerTitle } from '@/domain/awards/awardTitles';
import { titleCollection } from '@/domain/awards/titleCollection';
import type { PlayerId } from '@/domain/game/ids';
import { toPlayerId } from '@/domain/game/ids';
import type { Game, Player } from '@/domain/game/types';
import type { GameResult, PlayerStats } from '@/domain/stats/stats';
import { playerStats } from '@/domain/stats/stats';
import { useT } from '@/i18n';
import { useNowMs } from '@/hooks/useNowMs';
import { useLiveGames, usePlayer } from '@/store/selectors';
import { useRouteId } from '@/hooks/useRouteParam';
import type { ProfileFigure, ProfileRecord, RecentForm } from '@/features/players/utils/profileLabels';
import { profileFigures, profileRecords, recentForm } from '@/features/players/utils/profileLabels';

/** A finished game of the history, with the title the player earned in it. */
export interface HistoryEntry extends GameResult {
  readonly title: Title | undefined;
}

/** What the profile of a player still registered shows. */
export interface PlayerProfile {
  readonly player: Player;
  readonly stats: PlayerStats;
  readonly figures: readonly ProfileFigure[];
  readonly records: readonly ProfileRecord[];
  readonly form: RecentForm;
  /** The titles the showcase lists, rarest first: the rarest few until the whole collection is asked for. */
  readonly titles: readonly CollectedTitle[];
  /** Titles of the catalogue the player has earned. */
  readonly titlesFound: number;
  /** The collection holds more titles than the showcase lists folded. */
  readonly canExpandTitles: boolean;
  readonly areTitlesExpanded: boolean;
  /** The finished games listed, the latest ones until the whole history is asked for. */
  readonly history: readonly HistoryEntry[];
  /** The history is longer than what is listed folded. */
  readonly canExpandHistory: boolean;
  readonly isHistoryExpanded: boolean;
  /** Unfolded, the history holds more games than it lists. */
  readonly hasMoreHistory: boolean;
  /** The time the history's games are dated against. */
  readonly nowMs: number;
}

/** The profile of the player in the route, every live game, and where the profile leads. */
export interface PlayerProfileScreenState {
  /** Undefined once the player is deleted. */
  readonly profile: PlayerProfile | undefined;
  readonly toggleTitles: () => void;
  readonly toggleHistory: () => void;
  /** Lists the next page of the unfolded history. */
  readonly showMoreHistory: () => void;
  readonly back: () => void;
  readonly edit: (player: Player) => void;
  readonly openGame: (game: Game) => void;
}

/** How many titles the showcase lists before « Tout voir »: two rows of two. */
const FOLDED_TITLES_LENGTH = 4;
/** How many finished games the profile lists before « Tout voir ». */
const FOLDED_HISTORY_LENGTH = 5;
/** How many more each page of the unfolded history lists: its rows sit in the profile's scroll view, which renders them all. */
const HISTORY_PAGE_LENGTH = 20;

/** A player's statistics, records and history, and the profile's navigation (decision 0007). */
export function usePlayerProfileScreen(): PlayerProfileScreenState {
  const tr = useT();
  const router = useRouter();
  const id = toPlayerId(useRouteId());
  const player = usePlayer(id);
  const games = useLiveGames();
  const nowMs = useNowMs();
  const [listed, setListed] = useState(FOLDED_HISTORY_LENGTH);
  const [areTitlesExpanded, setTitlesExpanded] = useState(false);
  const stats = playerStats(games, id);
  const collection = titleCollection(games, id);
  // Memoised by hand: left to the compiler, the stats share a cache scope with `listed` and `nowMs`
  // and are worked out again on every « Voir plus » (checked on the compiled code).
  const history = useMemo(() => withTitles(stats.history.slice(0, listed), games, id), [listed, stats, games, id]);
  const isHistoryExpanded = listed > FOLDED_HISTORY_LENGTH;

  const profile = player && {
    player,
    stats,
    figures: profileFigures(stats, tr),
    records: profileRecords(stats, tr),
    form: recentForm(stats, tr),
    titles: areTitlesExpanded ? collection : collection.slice(0, FOLDED_TITLES_LENGTH),
    titlesFound: collection.length,
    canExpandTitles: collection.length > FOLDED_TITLES_LENGTH,
    areTitlesExpanded,
    history,
    canExpandHistory: stats.history.length > FOLDED_HISTORY_LENGTH,
    isHistoryExpanded,
    hasMoreHistory: isHistoryExpanded && stats.history.length > listed,
    nowMs,
  };
  return {
    profile,
    toggleTitles: () => setTitlesExpanded((expanded) => !expanded),
    toggleHistory: () => setListed(isHistoryExpanded ? FOLDED_HISTORY_LENGTH : HISTORY_PAGE_LENGTH),
    showMoreHistory: () => setListed((count) => count + HISTORY_PAGE_LENGTH),
    back: () => router.back(),
    edit: (p) => router.push({ pathname: '/players/edit', params: { id: p.id } }),
    openGame: (game) => router.push({ pathname: '/game/[id]/end', params: { id: game.id } }),
  };
}

function withTitles(results: readonly GameResult[], games: readonly Game[], playerId: PlayerId): HistoryEntry[] {
  return results.map((result) => ({ ...result, title: playerTitle(result.game, games, playerId) }));
}
