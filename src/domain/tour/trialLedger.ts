import type { GameId, PlayerId } from '@/domain/game/ids';

/** What the trial game created, noted before it is: the ids to delete when the tour ends, however it ends. */
export interface TrialLedger {
  readonly gameId: GameId;
  /** The players made up for the trial game; the user's own player is never in it. */
  readonly playerIds: readonly PlayerId[];
  /** The user's own player, once they chose not to keep it: a choice that outlives a failed delete or a killed app. */
  readonly droppedPlayerId?: PlayerId;
}
