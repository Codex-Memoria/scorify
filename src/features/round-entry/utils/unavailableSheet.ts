/** Why a sheet cannot show its game: the game is gone, the sheet is not the one for it (its seats do not fit, or it is a finish order), or it is over. */
export type UnavailableReason = 'missing' | 'wrongSheet' | 'finished';

/** What a sheet's hook gives in place of the sheet when it cannot show its game, and closing it. */
export interface UnavailableSheetView {
  readonly unavailable: UnavailableReason;
  readonly close: () => void;
}
