import { isTeam } from '@/domain/game/teams';
import type { Game } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** How to count the seats of `game`: « 4 joueurs », or « 2 équipes » when each seat is a team (decision 0003). */
export function seatWordingOf(tr: Dict, game: Pick<Game, 'participants'>): (count: number) => string {
  return game.participants.some(isTeam) ? tr.common.teams : tr.common.players;
}
