import { useIsFocused, useRouter } from 'expo-router';
import { isFinished, playedNewestFirst } from '@/domain/game/lifecycle';
import { isEveryPlayerRegistered } from '@/domain/game/participants';
import { leaderOf } from '@/domain/game/scoring';
import type { FinishedGame, Game, Participant, Player } from '@/domain/game/types';
import { useLiveGames, usePlayers } from '@/store/selectors';
import { useNowMs } from '@/hooks/useNowMs';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';
import { useTextScale } from '@/ui/layout/useTextScale';
import { useConsentNote } from '@/features/home/hooks/useConsentNote';
import type { UnreadableRecordsNotice } from '@/features/home/hooks/useUnreadableRecordsNotice';
import { useUnreadableRecordsNotice } from '@/features/home/hooks/useUnreadableRecordsNotice';
import { homeBlockGap } from '@/features/home/utils/homeBlockGap';
import type { HomeStatusBarStyle } from '@/features/home/utils/homeStatusBarStyle';
import { homeStatusBarStyle } from '@/features/home/utils/homeStatusBarStyle';

/** A finished game of the home's list, with its winner, the first of those tied at the top. */
export interface RecentGame {
  readonly game: FinishedGame;
  readonly winner: Participant | undefined;
}

/** What the home shows, whatever the theme, and where its buttons lead. */
export interface HomeScreenModel {
  /** The gap above each notice, the title and the start tiles. */
  readonly blockGap: SpaceToken;
  /** The status bar icons' colour while the home is shown; none while another screen is on top. */
  readonly statusBarStyle: HomeStatusBarStyle | undefined;
  /** The padding above the header, which clears the status bar. */
  readonly headerPaddingTopPt: number;
  /** Damaged records left out at start, told until the user closes it. */
  readonly unreadableNotice: UnreadableRecordsNotice | undefined;
  /** Closes the note that the answer about what the app may send was taken; none while there is no such note. */
  readonly closeConsentNote: (() => void) | undefined;
  readonly running: Game | undefined;
  /** The last game played, offered again while no game is in progress and none of its players is deleted. */
  readonly replay: FinishedGame | undefined;
  /** Opens the setup of a game with the same players and rules, ready to start. */
  readonly rematch: (game: FinishedGame) => void;
  /** The last finished games, the most recently started first. */
  readonly recent: readonly RecentGame[];
  /** The time the recent games are dated against (« today », « yesterday »). */
  readonly nowMs: number;
  /** Opens the list of saved games to start one from. */
  readonly chooseGame: () => void;
  /** Opens a new game with quick rules. */
  readonly startQuickGame: () => void;
  readonly openGame: (game: Game) => void;
  /** Opens the results of a finished game. */
  readonly openResults: (game: FinishedGame) => void;
  readonly openSettings: () => void;
}

/** The home lists the last three results only: the full list is the history tab. */
const RECENT_COUNT = 3;

/** Reads what the home screen shows: the game in progress, if any, the last results, the replay and the phone's layout values. */
export function useHomeScreen(): HomeScreenModel {
  const router = useRouter();
  const games = useLiveGames();
  const players = usePlayers();
  const nowMs = useNowMs();
  const th = useTheme();
  const textScale = useTextScale();
  const statusBarHeightPt = useStatusBarHeight();
  const isFocused = useIsFocused();
  const unreadableNotice = useUnreadableRecordsNotice();
  const closeConsentNote = useConsentNote();
  const running = games.find((g) => g.status === 'running');
  return {
    blockGap: homeBlockGap(textScale),
    statusBarStyle: homeStatusBarStyle({ isFocused, isDark: th.dark }),
    headerPaddingTopPt: statusBarHeightPt + th.space.lg,
    unreadableNotice,
    closeConsentNote,
    running,
    replay: running ? undefined : replayOf(games, players),
    rematch: (game) => router.push({ pathname: '/game/new', params: { rematch: game.id } }),
    recent: games
      .filter(isFinished)
      .slice(0, RECENT_COUNT)
      .map((game) => ({ game, winner: leaderOf(game) })),
    nowMs,
    chooseGame: () => router.push('/games/choose'),
    startQuickGame: () => router.push('/game/new'),
    openGame: (game) => router.push(`/game/${game.id}`),
    openResults: (game) => router.push(`/game/${game.id}/end`),
    openSettings: () => router.push('/settings'),
  };
}

function replayOf(games: readonly Game[], players: readonly Player[]): FinishedGame | undefined {
  const [last] = playedNewestFirst(games);
  return last && isEveryPlayerRegistered(last, players) ? last : undefined;
}
