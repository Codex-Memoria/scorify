import type { RankingEntry } from '@/domain/game/scoring';
import { PODIUM_PLACES } from '@/features/play/utils/podiumPlaces';

/** Across the screen, from 0 (left) to 1 (right): the podium's steps by place (1st in the middle, 2nd left, 3rd right). */
const PODIUM_SPOTS: readonly number[] = [0.5, 0.2, 0.8];

/** Where the celebration's light falls: on each podium step a first place holds, a shared one included. */
export function winnerSpots(rows: readonly RankingEntry[]): number[] {
  return rows.slice(0, PODIUM_PLACES).flatMap((seat, i) => {
    const spot = PODIUM_SPOTS[i];
    return seat.rank === 1 && spot !== undefined ? [spot] : [];
  });
}
