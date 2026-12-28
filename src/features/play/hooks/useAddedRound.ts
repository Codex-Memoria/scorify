import { useState } from 'react';
import type { Game, GameRound } from '@/domain/game/types';

/** What changes the rounds without adding one. */
export interface AddedRoundOptions {
  /** A deleted round is being put back: the game grows by it, which is no round just played. */
  readonly restoring?: boolean;
}

/**
 * The round a change to the game's rounds just added, until the next change; none after a
 * correction, an undo or a deleted round put back. Opening the game tells nothing, and passing the
 * deal, reordering or recolouring seats rebuilds the game but keeps its rounds array, so it changes nothing.
 */
export function useAddedRound(game: Game | undefined, { restoring = false }: Readonly<AddedRoundOptions> = {}): GameRound | undefined {
  const [seen, setSeen] = useState(game?.rounds);
  const [added, setAdded] = useState<GameRound | undefined>();
  // Adjusted while rendering, from the rounds seen last render; the rounds a game shows up with are seen, not added.
  if (game && game.rounds !== seen) {
    setSeen(game.rounds);
    const isAdd = seen !== undefined && game.rounds.length > seen.length && !restoring;
    setAdded(isAdd ? game.rounds[game.rounds.length - 1] : undefined);
  }
  return added;
}
