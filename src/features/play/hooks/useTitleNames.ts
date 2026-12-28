import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import { seatOf } from '@/domain/game/seats';
import { isTeam } from '@/domain/game/teams';
import type { Game, Participant } from '@/domain/game/types';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { TitleNames } from '@/features/play/utils/titlePhrase';

/** The names a seat's title quotes, named the way the rest of the screen names them, and whether the seat is a team. */
export function useTitleNames(game: Pick<Game, 'id' | 'participants'>, seat: Participant, title: EarnedTitle | undefined): TitleNames {
  const name = useParticipantName();
  return { seatName: name(seat), team: isTeam(seat), ...(title?.rival === undefined ? {} : { rival: name(seatOf(game, title.rival)) }) };
}
