/** Why a sheet cannot show its game: the game is gone, the sheet is not the one for it (its seats do not fit, or it is a finish order), or it is over. */
export type UnavailableReason = 'missing' | 'wrongSheet' | 'finished';

/** What a sheet's hook gives in place of the sheet when it cannot show its game, and closing it. */
export interface UnavailableSheetView {
  readonly unavailable: UnavailableReason;
  /** The sheet's own words for why, where the reason's generic ones say less. */
  readonly message?: string;
  readonly close: () => void;
}
