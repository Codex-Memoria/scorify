import { isFinishOrder } from '@/domain/game/counting';
import { checkEnd } from '@/domain/game/endConditions';
import type { NameOf } from '@/domain/game/participants';
import { leaders } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { finalRoundNotice, finalRoundSentence } from '@/utils/finalRoundNotice';
import { roundWordingOf } from '@/utils/roundWording';

/** The board's empty note: the main button it points at, which `buttonLabel` names, and the seats of a finish order already placed. */
export interface EmptyBoard {
  readonly buttonLabel: string;
  readonly placedSeats: number;
}

/**
 * The game's name and how it ends; without a target or a round limit, only « Terminer » ends it, so it
 * says so. A finish order ends once everyone is placed: its name says that.
 */
export function gameHeaderLabel(tr: Dict, game: Readonly<Game>): string {
  const { targetScore, maxRounds, winCondition } = game.rulesSnapshot;
  if (isFinishOrder(game.rulesSnapshot)) return `${game.name} · ${tr.rules.countingFinishOrder}`;
  if (targetScore !== undefined) return `${game.name} · ${winCondition === 'highest' ? tr.rules.target(targetScore) : tr.rules.endAt(targetScore)}`;
  if (maxRounds !== undefined) return `${game.name} · ${roundWordingOf(tr, game.rulesSnapshot).count(maxRounds)}`;
  return tr.game.endlessLabel(game.name);
}

/** The title over the live podium: the game and the round it stands after; a finish order has no round to count, so it keeps its header. */
export function podiumLabel(tr: Dict, game: Readonly<Game>): string {
  if (isFinishOrder(game.rulesSnapshot)) return gameHeaderLabel(tr, game);
  return roundWordingOf(tr, game.rulesSnapshot).podiumLabel(game.name, game.rounds.length);
}

/** What the game says while the next round is the last turn its target gives: who reached the target and who plays it; none otherwise. */
export function finalRoundLabel(tr: Dict, game: Readonly<Game>, name: NameOf): string | undefined {
  const { finalRound } = checkEnd(game);
  if (!finalRound) return undefined;
  const notice = finalRoundNotice(game, finalRound, name);
  return finalRoundSentence(tr, notice, tr.format.score(notice.target));
}

/** What the main button of the game screen does: enters the next round, or places the seats of a finish order, resuming the order begun. */
export function nextRoundLabel(tr: Dict, game: Readonly<Game>, placedSeats: number): string {
  if (!isFinishOrder(game.rulesSnapshot)) return roundWordingOf(tr, game.rulesSnapshot).title(game.rounds.length + 1);
  return placedSeats > 0 ? tr.game.resumeOrder : tr.game.enterOrder;
}

/** What the board says before the first round, pointing at the main button; a finish order says how far its order has gone. */
export function emptyBoardNote(tr: Dict, game: Readonly<Game>, { buttonLabel, placedSeats }: Readonly<EmptyBoard>): string {
  if (!isFinishOrder(game.rulesSnapshot)) return roundWordingOf(tr, game.rulesSnapshot).emptyBoard(buttonLabel);
  return placedSeats > 0 ? tr.game.orderBegun(placedSeats, buttonLabel) : tr.game.noOrder(buttonLabel);
}

/** Who leads: a dash before the first round, « Égalité » when several share the lead. */
export function leaderLabel(tr: Dict, game: Readonly<Game>, name: NameOf): string {
  const [lead, ...tied] = leaders(game);
  if (game.rounds.length === 0 || !lead) return '—';
  if (tied.length > 0) return tr.common.tie;
  return name(lead.participant);
}
