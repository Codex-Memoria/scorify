import { useState } from 'react';
import type { Game, GameRound } from '@/domain/game/types';
import type { AddedRoundOptions } from './useAddedRound';
import { useAddedRound } from './useAddedRound';

/** The round just saved, whose banner is up until the player's next action on the game. */
export interface SavedRoundModel {
  /** The 1-based number of the round the banner tells about, none when it is not up. */
  readonly shown: number | undefined;
  /** Takes the banner down: the player moved on. */
  readonly dismiss: () => void;
}

/**
 * The banner of a round just added to a running game. It has no timer: it stays until `dismiss`, which the
 * screen calls on the player's next action. While `visible` is false (the entry sheet that saved the round still
 * covers the screen) it waits, so it is told once the game is in view. Undoing or correcting a round, putting
 * back a deleted one (`options.restoring`), or finishing the game, takes it down.
 */
export function useSavedRound(game: Game | undefined, visible: boolean, options?: Readonly<AddedRoundOptions>): SavedRoundModel {
  const added = useAddedRound(game, options);
  const [dismissed, setDismissed] = useState<GameRound | undefined>();
  const isUp = visible && game?.status === 'running' && added !== undefined && added !== dismissed;
  return { shown: isUp ? added.index : undefined, dismiss: () => setDismissed(added) };
}
