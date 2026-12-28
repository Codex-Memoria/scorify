/** What a sheet of a game answers once its game is gone: only a way to close the sheet. */
export interface MissingGameState {
  readonly kind: 'missing';
  readonly close: () => void;
}
