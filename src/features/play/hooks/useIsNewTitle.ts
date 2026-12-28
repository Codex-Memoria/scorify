import type { Title as EarnedTitle } from '@/domain/awards/awardTitles';
import { pastResults } from '@/domain/awards/titleHistory';
import { isFirstTimeTitle, titleMemoryOf } from '@/domain/awards/titleMemory';
import { playedNewestFirst } from '@/domain/game/lifecycle';
import type { FinishedGame, Participant } from '@/domain/game/types';
import { useLiveGames } from '@/store/selectors';

/** Whether the seat's title is new to its player: no earlier game gave it. Meant for the one seat a sheet tells. */
export function useIsNewTitle(game: FinishedGame, seat: Participant, title: EarnedTitle | undefined): boolean {
  const games = useLiveGames();
  if (!title) return false;
  const past = pastResults(game, playedNewestFirst(games)).get(seat.id);

  return isFirstTimeTitle(titleMemoryOf(past), title.id);
}
