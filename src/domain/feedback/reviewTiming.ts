import { isPlayed } from '@/domain/game/lifecycle';
import type { Game } from '@/domain/game/types';
import type { EpochMs } from '@/lib/epoch';

const MIN_GAMES = 5;
const MIN_DAYS = 2;

/** Whether the games played are enough to have an opinion of the app: five of them, ended on two different days (decision 0046). */
export function hasPlayedEnoughToReview(games: readonly Game[]): boolean {
  const played = games.filter(isPlayed);
  const days = new Set(played.map((game) => localDayOf(game.endedAt)));

  return played.length >= MIN_GAMES && days.size >= MIN_DAYS;
}

const localDayOf = (atMs: EpochMs): string => new Date(atMs).toDateString();
