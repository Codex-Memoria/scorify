import { useEffect, useRef, useState } from 'react';
import { canRestoreRound } from '@/domain/game/dealRounds';
import { canInsertRound } from '@/domain/game/rounds';
import type { Game } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useServices } from '@/hooks/useServices';
import { useRemovedRoundOf } from '@/store/selectors';

/** The round just deleted, whose banner offers to put it back until the player's next action. */
export interface RemovedRoundModel {
  /** The 1-based number the deleted round had, none when its banner is not up or a deal played since would not hold it back. */
  readonly shown: number | undefined;
  /** True while the round is being put back: the game then grows by a round that is no new one. */
  readonly restoring: boolean;
  /** Puts the round back at its place, and takes the banner down. */
  readonly restore: () => void;
  /** Takes the banner down: the player moved on. */
  readonly dismiss: () => void;
}

/**
 * The deleted round of `game` to put back, which the store holds so that the banner follows the game from
 * the end screen to its board when the deletion reopens it. It has no timer: it stays until `dismiss`,
 * which the screen calls on the player's next action, or until the player leaves the game.
 */
export function useRemovedRound(game: Readonly<Game> | undefined): RemovedRoundModel {
  const { games } = useServices();
  const gameId = game?.id;
  const round = useRemovedRoundOf(gameId);
  const [restore, restoring] = useAction(async () => {
    if (gameId && round) await games.restoreRound(gameId, round);
  });
  const dismiss = (): void => {
    if (gameId) games.forgetRemovedRound(gameId);
  };
  useForgetWhenLeft(game);
  // Guard only: every other write drops the offer (decision 0040), so a round that no longer fits is reached by a store written outside the service.
  const offered = game && round && canInsertRound(game.rounds, round.index) && canRestoreRound(game, round) ? round.index : undefined;
  return { shown: offered, restoring, restore, dismiss };
}

/**
 * Forgets the game's deleted round when its screen goes away, unless the game changed status since the
 * screen showed it: its other screen takes over (the end screen sends a reopened game to its board, and back
 * once an undo ends it again) and shows the banner next.
 */
function useForgetWhenLeft(game: Readonly<Game> | undefined): void {
  const { games } = useServices();
  const gameId = game?.id;
  const [shownStatus] = useState(game?.status);
  const handsOver = useRef(false);
  // Read when the screen goes away, so it holds what the last committed render showed.
  useEffect(() => {
    handsOver.current = game?.status !== shownStatus;
  }, [game?.status, shownStatus]);
  useEffect(
    () => () => {
      if (gameId && !handsOver.current) games.forgetRemovedRound(gameId);
    },
    [gameId, games]
  );
}
