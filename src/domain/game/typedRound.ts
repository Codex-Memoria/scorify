import type { ParticipantId } from '@/domain/game/ids';

/**
 * The scores typed on the free round sheet and not saved yet, kept so closing the sheet or locking
 * the phone loses nothing. `editing` and `roundNumber` say which round they are for.
 */
export interface TypedRound {
  /** The round being entered, or corrected when `editing`. */
  readonly roundNumber: number;
  readonly editing: boolean;
  /** The text of each seat's field. */
  readonly values: Readonly<Record<ParticipantId, string>>;
  /** The seats typed or stepped by hand; the others may be deduced from the round total. */
  readonly entered: readonly ParticipantId[];
}

/** The longest typed score text a stored draft may hold; a longer one reads as damaged. */
export const MAX_TYPED_LENGTH = 16;

/** The text of a seat's field before anything is typed in it. */
export const UNTYPED_SCORE = '0';

/** Whether `typed` was kept for the round `roundNumber`, entered or corrected as `editing` says. */
export function isTypedFor(typed: Readonly<TypedRound>, roundNumber: number, editing: boolean): boolean {
  return typed.roundNumber === roundNumber && typed.editing === editing;
}
