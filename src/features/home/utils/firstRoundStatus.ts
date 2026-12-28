import { traitsOf } from '@/domain/game/calculators';
import { isFinishOrder } from '@/domain/game/counting';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/** What a running game's card on the home says before its first round: the round to play, the points to count, or for a finish order, the order to enter. */
export function firstRoundStatus(tr: Dict, game: Readonly<Pick<Game, 'rulesSnapshot'>>): string {
  if (traitsOf(game.rulesSnapshot).sheetIsScreen) return tr.perPoint.status;
  return isFinishOrder(game.rulesSnapshot) ? tr.common.noOrder : roundWordingOf(tr, game.rulesSnapshot).firstToPlay;
}
