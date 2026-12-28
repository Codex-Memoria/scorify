import type { GameId } from '@/domain/game/ids';
import type { Game } from '@/domain/game/types';

/** Whether game `id` is finished in `after` and was not in `before`: it ended between the two. */
export function becameFinished(before: readonly Game[], after: readonly Game[], id: GameId): boolean {
  const isFinishedIn = (games: readonly Game[]): boolean => games.find((game) => game.id === id)?.status === 'finished';
  return isFinishedIn(after) && !isFinishedIn(before);
}
