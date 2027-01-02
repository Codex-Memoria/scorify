import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';
import { useRouter } from 'expo-router';
import { getCatalogGame } from '@/catalog/entries';
import { guideText } from '@/catalog/guides';
import type { GameId } from '@/domain/game/ids';
import type { RankingEntry } from '@/domain/game/scoring';
import { ranking } from '@/domain/game/scoring';
import { isFinished } from '@/domain/game/lifecycle';
import type { FinishedGame, Participant } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useI18n } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { endReasonLabel, endShortSummary, endSummary, roundsPlayed } from '@/features/play/utils/endScreenLabels';
import type { SpokenLine } from '@/features/play/utils/spokenLine';
import { useReopenedReason } from '@/features/play/hooks/useReopenedReason';
import type { ReopenedReason } from '@/utils/reopened';
import { useRouteGame } from '@/hooks/useRouteGame';
import type { EndHighlights } from '@/features/play/hooks/useEndHighlights';
import { useEndHighlights } from '@/features/play/hooks/useEndHighlights';
import type { ScoreSheetModel } from '@/features/play/hooks/useScoreSheet';
import { useScoreSheet } from '@/features/play/hooks/useScoreSheet';
import { runAfter } from '@/utils/runAfter';
import { winnerSpots } from '@/features/play/utils/winnerSpots';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';

/** The finished game, its ranking, titles, highlights and score sheet, and the end screen's actions. */
export interface EndScreenModel extends EndHighlights {
  readonly kind: 'finished';
  readonly game: FinishedGame;
  readonly reason: string;
  /** The game, the rounds played and the time taken, under the reason (endSummary). */
  readonly summary: SpokenLine;
  /** The header's one line at the largest text tier, the game and its time (endShortSummary). */
  readonly shortSummary: SpokenLine;
  /** The rounds played, which the rounds tab says at the largest text tier (roundsPlayed). */
  readonly playedLabel: string;
  /** The seats from first to last. */
  readonly ranking: readonly RankingEntry[];
  /** Every seat sharing the first place. */
  readonly winners: readonly RankingEntry[];
  /** How the game's own rules settle a shared first place; undefined with a single winner or a game whose rule is not known. */
  readonly tieBreak: string | undefined;
  /** The seats from first to last, each with its gap to the first. */
  readonly podium: readonly PodiumEntry[];
  /** Where each winner stands across the screen, from 0 to 1, for the celebration's light. */
  readonly winnersAt: readonly number[];
  /** The score sheet of every round, each round touched to correct or delete it. */
  readonly sheet: ScoreSheetModel;
  /** Plays on a game ended by hand; undefined for one its rules ended, which a correction reopens. */
  readonly resume: (() => void) | undefined;
  readonly share: () => void;
  /** Saves a guest as a player. */
  readonly register: (guest: Participant) => void;
  /** Opens the setup of a game with the same players and rules, ready to start. */
  readonly rematch: () => void;
  readonly goHome: () => void;
}

/** A game running again: where the screen sends the player, and why when a correction undid its end. */
export interface RunningGameState {
  readonly kind: 'running';
  readonly gameId: GameId;
  readonly reopened: ReopenedReason | undefined;
}

/** The end screen: the finished game, the game running again (nothing to show), or the game gone. */
export type EndScreenState = { readonly kind: 'missing' } | RunningGameState | EndScreenModel;

/**
 * The game of the route once finished, and sharing, registering guests and the way to a rematch (decision 0007).
 * @param card - the off-screen card captured as the shared image; the screen owns it, as it renders it.
 */
export function useEndScreen(card: RefObject<HostInstance | null>): EndScreenState {
  const { tr, locale } = useI18n();
  const router = useRouter();
  const { id, game } = useRouteGame();
  const highlights = useEndHighlights(game);
  const sheet = useScoreSheet(game);
  const { games, device, usage } = useServices();
  const reopened = useReopenedReason(game);

  // Guarded, a double tap would save the same name twice.
  const [register] = useAction((guest: Participant) => games.registerGuest(id, guest.id, guest.color));
  // Guarded: a double tap would open two share sheets.
  const [share] = useAction(
    async () => {
      await device.sharing.shareView(card, tr.share.dialogTitle);
      if (game) usage.reportShare(game);
    },
    { fallback: tr.share.failed }
  );
  // Resuming sets the game running; this hook then answers { kind: 'running' } and the screen redirects to the board.
  const [resume] = useAction(() => games.resume(id));

  if (!game || !sheet) return { kind: 'missing' };
  if (!isFinished(game)) return { kind: 'running', gameId: game.id, reopened };
  const rows = ranking(game);
  const winners = rows.filter((r) => r.rank === 1);
  const entry = getCatalogGame(game.catalogId);
  return {
    kind: 'finished',
    game,
    reason: endReasonLabel(tr, game),
    summary: endSummary(tr, game),
    shortSummary: endShortSummary(tr, game),
    playedLabel: roundsPlayed(tr, game),
    ranking: rows,
    winners,
    tieBreak: winners.length > 1 && entry ? guideText(entry, locale).tieBreak : undefined,
    podium: podiumEntries(tr, rows, game.rulesSnapshot),
    winnersAt: winnerSpots(rows),
    sheet,
    ...highlights,
    resume: game.endReason === 'manual' ? runAfter(sheet.removedRound.dismiss, resume) : undefined,
    share: runAfter(sheet.removedRound.dismiss, share),
    register: runAfter(sheet.removedRound.dismiss, register),
    rematch: () => router.push({ pathname: '/game/new', params: { rematch: game.id } }),
    goHome: () => router.replace('/'),
  };
}
