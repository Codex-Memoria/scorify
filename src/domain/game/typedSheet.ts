import type { ParticipantId } from '@/domain/game/ids';

/**
 * What is typed on the end-of-game sheet and not saved yet, kept so closing the sheet or locking the
 * phone loses nothing. `editing` says whether it corrects the saved round or enters it.
 */
export interface TypedSheet {
  readonly editing: boolean;
  /** The text of each box typed in, by seat then box id. */
  readonly texts: Readonly<Record<ParticipantId, Readonly<Record<string, string>>>>;
}
