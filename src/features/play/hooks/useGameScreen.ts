import { useState } from 'react';
import type { ImperativeRouter } from 'expo-router';
import { useIsFocused, useRouter } from 'expo-router';
import { traitsOf } from '@/domain/game/calculators';
import type { GameId } from '@/domain/game/ids';
import { isFinishOrder } from '@/domain/game/counting';
import { dealerFor } from '@/domain/game/dealer';
import type { ApproachAlert } from '@/domain/game/endConditions';
import { approachAlert } from '@/domain/game/endConditions';
import { entrySheet } from '@/domain/game/entrySheet';
import { correctionHref, sheetRoute } from '@/features/play/utils/sheetRoute';
import { canEditRound } from '@/domain/game/rounds';
import { ranking } from '@/domain/game/scoring';
import { seatOf } from '@/domain/game/seats';
import { isTeam } from '@/domain/game/teams';
import type { Game } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useConfirmedDelete } from '@/hooks/useConfirmedDelete';
import { useConfirmedFinish } from '@/hooks/useConfirmedFinish';
import type { NameOf } from '@/domain/game/participants';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useUndoLastRound } from '@/hooks/useUndoLastRound';
import { roundUndoQuestion } from '@/utils/undoQuestion';
import { emptyBoardNote, finalRoundLabel, gameHeaderLabel, leaderLabel, nextRoundLabel, podiumLabel } from '@/features/play/utils/gameScreenLabels';
import { winDirection } from '@/utils/ruleLabels';
import { runAfter } from '@/utils/runAfter';
import { canChangeRules } from '@/utils/settableRules';
import { useOrderPlaced } from './useOrderPlaced';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';
import { podiumEntries } from '@/features/play/utils/podiumPlaces';
import type { PodiumHeadline } from '@/features/play/utils/podiumHeadline';
import { usePodiumHeadline } from '@/features/play/hooks/usePodiumHeadline';
import type { RoundHighlightModel } from './useRoundHighlight';
import type { ScoreSheetModel } from './useScoreSheet';
import { useKeepScreenOn } from '@/hooks/useKeepScreenOn';
import { useScoreSheet } from './useScoreSheet';
import { useRoundHighlight } from './useRoundHighlight';
import { useSavedRound } from './useSavedRound';
import type { ReopenedNoticeText } from '@/hooks/useReopenedNotice';
import { useReopenedNotice } from '@/hooks/useReopenedNotice';
import type { GameMenuItem, GameMenuKey } from '@/components/GameMenu';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useTourGameView } from '@/features/play/hooks/useTourGameView';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';

/** What the body of a game shows: its score sheet, its chart or its podium. */
export type GameMode = 'table' | 'chart' | 'podium';

/** The seat close to the target, and the points it still needs. */
export interface TargetAlert {
  readonly seatName: string;
  /** The seat is a team: its name takes no verb. */
  readonly team: boolean;
  readonly remaining: number;
}

/** A game in play, and everything its screen shows and does. */
export interface GameScreenModel extends GameViews {
  readonly kind: 'ready';
  readonly game: Game;
  /** The ranking with each seat's gap to the first place, as the podium shows it. */
  readonly podium: readonly PodiumEntry[];
  /** What the podium says above its steps; worked out only while it shows. */
  readonly podiumHeadline: PodiumHeadline | undefined;
  readonly menuItems: readonly GameMenuItem[];
  /** The game and how it ends, or the round on the podium. */
  readonly navLabel: string;
  /** Who wins a game counted in points; the podium shows it by its steps. */
  readonly winText: string | undefined;
  readonly leaderText: string;
  readonly played: number;
  /** The word over the board's count, « Tour ». */
  readonly roundName: string;
  /** False for a finish order: one round of places, which the header does not count and a chart would not draw. */
  readonly countsRounds: boolean;
  /** Shown above the sheet and the chart, not on the podium. */
  readonly alert: TargetAlert | undefined;
  /** Who reached a target that gives a last turn and who plays it, while the next round is that turn; shown in place of the alert. */
  readonly finalRoundNote: string | undefined;
  readonly nextRoundLabel: string;
  /** What the board says before the first round, naming the main button (nextRoundLabel). */
  readonly emptyNote: string;
  /** The latest round's highlight, held while a round-entry sheet covers the screen. */
  readonly highlight: RoundHighlightModel;
  /** The number of the round just saved, told by a banner until the player's next action. */
  readonly savedRound: number | undefined;
  /** Why the game plays on, when the end screen sent the player back after a correction undid its end; told until the next action. */
  readonly reopened: ReopenedNoticeText | undefined;
  /** The score sheet's layout, totals and round actions. */
  readonly sheet: ScoreSheetModel;
  /** Undefined when the game has no guide in the catalogue. */
  readonly openGuide: (() => void) | undefined;
  readonly goHome: () => void;
  readonly finish: () => void;
  readonly enterNextRound: () => void;
}

/** The game screen's state: a game in play, a game that just ended, or none under this id. */
export type GameScreenState = { readonly kind: 'missing' } | { readonly kind: 'finished'; readonly gameId: GameId } | GameScreenModel;

/** The view of the game body and the options menu, with what changes them. */
interface GameViews {
  readonly mode: GameMode;
  readonly setMode: (mode: GameMode) => void;
  readonly isMenuOpen: boolean;
  readonly toggleMenu: () => void;
  readonly closeMenu: () => void;
}

/** What the game screen tells over its board, and taking it down. */
interface GameNotices {
  readonly highlight: RoundHighlightModel;
  readonly savedRound: number | undefined;
  readonly reopened: ReopenedNoticeText | undefined;
  /** Takes down the banners that go at the player's next action: the saved round, the deleted round and the reopened game. */
  readonly dismiss: () => void;
}

/**
 * What the commands of the game screen need: the router, the game, which holds its guide's catalogue id,
 * and what to run before the commands that do not leave the screen.
 */
interface GameCommandsInput {
  readonly router: ImperativeRouter;
  readonly game: Game;
  readonly finish: () => void;
  readonly onAction: () => void;
}

/** The game of the route, its mode and menu, and the actions of its screen (decision 0007). */
export function useGameScreen(): GameScreenState {
  const tr = useT();
  const router = useRouter();
  const { id, game } = useRouteGame();
  const sheet = useScoreSheet(game);
  const notices = useGameNotices(game, sheet);
  const { games } = useServices();
  const name = useParticipantName();
  const views = useGameViews(notices.dismiss);
  const { mode } = views;
  const podiumHeadline = usePodiumHeadline(mode === 'podium' ? game : undefined);
  useKeepScreenOn(game?.status === 'running');
  const { finish, undoLast, removeGame } = useGameActions(id, roundWordingOf(tr, game?.rulesSnapshot ?? {}), game?.rounds.length ?? 0);
  const placedSeats = useOrderPlaced(game);
  const [deal] = useAction(() => games.passDeal(id));

  if (!game || !sheet) return { kind: 'missing' };
  if (game.status === 'finished') return { kind: 'finished', gameId: game.id };
  const played = game.rounds.length;
  const finalRoundNote = mode === 'podium' ? undefined : finalRoundLabel(tr, game, name);
  const alert = mode === 'podium' || finalRoundNote ? null : approachAlert(game);
  const nextRound = nextRoundLabel(tr, game, placedSeats);
  const menuItems = menuItemsOf(tr, game, { deal, ...gameSheets(router, game, played), undoLast, delete: removeGame });
  return {
    kind: 'ready',
    game,
    podium: podiumEntries(tr, ranking(game), game.rulesSnapshot),
    podiumHeadline,
    ...views,
    menuItems,
    navLabel: mode === 'podium' ? podiumLabel(tr, game) : gameHeaderLabel(tr, game),
    winText: mode === 'podium' ? undefined : winDirection(tr, game.rulesSnapshot),
    leaderText: leaderLabel(tr, game, name),
    played,
    roundName: roundWordingOf(tr, game.rulesSnapshot).name,
    countsRounds: !isFinishOrder(game.rulesSnapshot),
    alert: alert ? targetAlertOf(game, alert, name) : undefined,
    finalRoundNote,
    nextRoundLabel: nextRound,
    emptyNote: emptyBoardNote(tr, game, { buttonLabel: nextRound, placedSeats }),
    highlight: notices.highlight,
    savedRound: notices.savedRound,
    reopened: notices.reopened,
    sheet: { ...sheet, chooseRoundAction: sheet.chooseRoundAction && runAfter(notices.dismiss, sheet.chooseRoundAction) },
    ...gameCommands({ router, game, finish, onAction: notices.dismiss }),
  };
}

/** The highlight and the banners of the game screen, which a round put back by the undo of its deletion does not raise. */
function useGameNotices(game: Game | undefined, sheet: ScoreSheetModel | undefined): GameNotices {
  const isFocused = useIsFocused();
  const restoring = sheet?.removedRound.restoring ?? false;
  const highlight = useRoundHighlight(game, isFocused, { restoring });
  const saved = useSavedRound(game, isFocused, { restoring });
  const reopened = useReopenedNotice(game);
  return {
    highlight,
    savedRound: saved.shown,
    reopened: reopened.shown,
    dismiss: () => {
      saved.dismiss();
      sheet?.removedRound.dismiss();
      reopened.dismiss();
    },
  };
}

/** The view the game body shows and the options menu: changing either is an action (GameNotices.dismiss). */
function useGameViews(onAction: () => void): GameViews {
  const [chosenMode, setMode] = useState<GameMode>('table');
  const [isMenuOpen, setMenuOpen] = useState(false);
  // The guided tour shows the view its bubble describes, which nothing on screen can change meanwhile.
  const mode = useTourGameView() ?? chosenMode;
  return {
    mode,
    setMode: runAfter(onAction, setMode),
    isMenuOpen,
    toggleMenu: runAfter(onAction, () => setMenuOpen((open) => !open)),
    closeMenu: () => setMenuOpen(false),
  };
}

/**
 * Finishing the game, undoing its last round and deleting it, each confirmed and guarded against double taps.
 * A game without a round is never finished: it only counts once played, so finishing it offers to delete it.
 */
function useGameActions(id: GameId, words: RoundWording, played: number): Readonly<Record<'finish' | 'undoLast' | 'removeGame', () => void>> {
  const tr = useT();
  const confirmDelete = useConfirmedDelete(id);
  const confirmFinish = useConfirmedFinish(id);
  const [finish] = useAction(async () => {
    if (played === 0) {
      await confirmDelete(words.finishEmptyBody);
      return;
    }
    await confirmFinish();
  });
  const undoLast = useUndoLastRound(id, roundUndoQuestion(words, played));
  const [removeGame] = useAction(() => confirmDelete(tr.game.deleteBody));
  return { finish, undoLast, removeGame };
}

/** The sheets the menu opens over the game: who starts, the seat order, its rules, and the last round to correct. */
function gameSheets(
  router: ImperativeRouter,
  game: Readonly<Game>,
  played: number
): Readonly<Record<'whoStarts' | 'order' | 'rules' | 'editLast', () => void>> {
  const { id } = game;

  return {
    whoStarts: () => router.push({ pathname: '/game/[id]/who-starts', params: { id } }),
    order: () => router.push({ pathname: '/game/[id]/order', params: { id } }),
    rules: () => router.push({ pathname: '/game/[id]/rules', params: { id } }),
    editLast: () => router.push(correctionHref(game, played)),
  };
}

/** The menu entries that apply to `game`, in menu order: no deal without a dealer, no draw where its calculator has none, no rules once none can change, no undo before a round. */
function menuItemsOf(tr: Dict, game: Readonly<Game>, handlers: Readonly<Record<GameMenuKey, () => void>>): GameMenuItem[] {
  const played = game.rounds.length;
  const words = roundWordingOf(tr, game.rulesSnapshot);
  const entries: readonly { key: GameMenuKey; label: string; applies: boolean }[] = [
    { key: 'deal', label: tr.dealer.next, applies: dealerFor(game, played + 1) !== undefined },
    { key: 'whoStarts', label: tr.whoStarts.title, applies: traitsOf(game.rulesSnapshot).startDraw },
    { key: 'order', label: tr.game.order, applies: true },
    { key: 'rules', label: tr.gameRules.title, applies: canChangeRules(game) },
    { key: 'editLast', label: words.editLast, applies: played > 0 && canEditRound(game.rulesSnapshot) },
    { key: 'undoLast', label: words.undoLast, applies: played > 0 },
    { key: 'delete', label: tr.game.deleteGame, applies: true },
  ];
  return entries.filter((e) => e.applies).map(({ key, label }) => ({ key, label, onPress: handlers[key], danger: key === 'delete' }));
}

/** The seat that approaches the target, named for the banner. */
function targetAlertOf(game: Readonly<Game>, { participantId, remaining }: Readonly<ApproachAlert>, name: NameOf): TargetAlert {
  const seat = seatOf(game, participantId);
  return { seatName: name(seat), team: isTeam(seat), remaining };
}

/**
 * The commands that leave the board or end the game; all but `goHome`, which leaves the screen,
 * first take down the banners that go at the next action.
 */
function gameCommands({
  router,
  game,
  finish,
  onAction,
}: Readonly<GameCommandsInput>): Pick<GameScreenModel, 'openGuide' | 'goHome' | 'finish' | 'enterNextRound'> {
  const openSheet = (): void => router.push({ pathname: `/game/[id]/${sheetRoute(entrySheet(game))}`, params: { id: game.id } });
  const { catalogId } = game;
  return {
    openGuide: catalogId ? runAfter(onAction, () => router.push({ pathname: '/games/guide', params: { catalogId, rulesOnly: '1' } })) : undefined,
    goHome: () => router.replace('/'),
    // Ending a finish order is placing everyone: « Terminer » opens the order, it never offers to delete the game.
    finish: runAfter(onAction, isFinishOrder(game.rulesSnapshot) ? openSheet : finish),
    enterNextRound: runAfter(onAction, openSheet),
  };
}
