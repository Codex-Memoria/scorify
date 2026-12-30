import { isFinishOrder } from '@/domain/game/counting';
import type { NameOf } from '@/domain/game/participants';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { gameStatus, idleStatus } from '@/utils/gameStatus';
import { roundWordingOf } from '@/utils/roundWording';
import { seatWordingOf } from '@/utils/seatWording';

/** What a history row says of its game: the state in words, then the table and rounds, which wrap apart. */
export interface HistoryLine {
  /** « Camille mène avec 2 400 », « Égalité à 60 », or « Aucun tour joué ». */
  readonly status: string;
  /** « 5 joueurs » or « 2 équipes », then « 6 tours »; none before the first round. */
  readonly counts: readonly string[];
}

/** A game's state in words, then the size of its table and its rounds played. */
export function historyLine(game: Readonly<Game>, name: NameOf, tr: Dict): HistoryLine {
  const status = gameStatus(game, name, tr);
  if (status === undefined) return { status: idleStatus(tr, game), counts: [] };
  // A finish order is one round placing every seat: counting it as a round says nothing.
  const rounds = isFinishOrder(game.rulesSnapshot) ? [] : [roundWordingOf(tr, game.rulesSnapshot).count(game.rounds.length)];
  return { status, counts: [seatWordingOf(tr, game)(game.participants.length), ...rounds] };
}

/** The row read aloud, every part set off by a comma: « Skyjo, 6 nov., Camille mène avec 2 400, 5 joueurs, 6 tours ». */
export function historyLabel(gameName: string, line: Readonly<HistoryLine>, date: string): string {
  return [gameName, date, line.status, ...line.counts].join(', ');
}
