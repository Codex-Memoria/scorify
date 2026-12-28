import { useState } from 'react';
import { isFinished } from '@/domain/game/lifecycle';
import type { FinishedGame, Game } from '@/domain/game/types';
import type { ReopenedReason } from '@/utils/reopened';
import { reopenedReasonOf } from '@/utils/reopened';

/**
 * Why the game runs again when a correction undoes its end: the end screen stays mounted
 * under the round sheet, so it sees the game run again, whichever correction did it. None while the
 * game is finished or if it was not finished by its rules.
 */
export function useReopenedReason(game: Game | undefined): ReopenedReason | undefined {
  const [ended, setEnded] = useState<FinishedGame | undefined>();
  // Adjusted while rendering, so the first render of the running game already knows why.
  if (game && isFinished(game) && game !== ended) setEnded(game);
  if (!game || isFinished(game) || !ended) return undefined;
  return reopenedReasonOf(ended);
}
