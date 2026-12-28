import { isFinishOrder } from '@/domain/game/counting';
import { leaders } from '@/domain/game/scoring';
import type { NameOf } from '@/domain/game/participants';
import { isTeam } from '@/domain/game/teams';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';
import { roundWordingOf } from '@/utils/roundWording';

/**
 * Where a game stands, « Camille mène avec 2 400 », « Léa gagne avec 49 » once finished, or
 * « Égalité à 60 »: a tie is a state of its own, never a seat that leads. None before the first round.
 */
export function gameStatus(game: Readonly<Game>, name: NameOf, tr: Dict): string | undefined {
  const [lead, ...tied] = leaders(game);
  if (game.rounds.length === 0 || !lead) return undefined;
  if (tied.length > 0) return tr.common.tied(lead.total);
  const say = isTeam(lead.participant) ? teamWording(game, tr) : personWording(game, tr);
  return say(name(lead.participant), lead.total);
}

/** « Ana mène avec 60 », or « Ana gagne avec 60 » once the game is over. */
function personWording(game: Readonly<Game>, tr: Dict): Dict['common']['wins'] {
  return game.status === 'finished' ? tr.common.wins : tr.common.leads;
}

/** « En tête : Les Bleus avec 60 », or « Victoire : Les Bleus avec 60 »: a team's name takes no verb. */
function teamWording(game: Readonly<Game>, tr: Dict): Dict['common']['winsTeam'] {
  return game.status === 'finished' ? tr.common.winsTeam : tr.common.leadsTeam;
}

/** What a game's row says before its first round: no round played, or for a finish order, that its order is still to enter. */
export function idleStatus(tr: Dict, game: Readonly<Pick<Game, 'rulesSnapshot'>>): string {
  return isFinishOrder(game.rulesSnapshot) ? tr.common.noOrder : roundWordingOf(tr, game.rulesSnapshot).none;
}
