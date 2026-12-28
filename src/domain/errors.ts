/** Rules the user can break, each with its own message in the dictionaries (`tr.errors[key]`). */
export type DomainErrorKey =
  | 'nameRequired'
  | 'nameTaken'
  | 'gameNameRequired'
  | 'sheetLineNameRequired'
  | 'gameNotFound'
  | 'dealNoDeal'
  | 'dealDiverged'
  | 'dealLitigeTaken'
  | 'dealLitigeNotLast'
  | 'roundNotRestorable';

/**
 * An expected failure the user can fix, thrown by the services and the domain rules they call.
 * Anything else that fails is a bug or a device problem: it is logged and the user gets a generic
 * message (see hooks/useErrorMessage.ts).
 */
export class DomainError extends Error {
  constructor(readonly key: DomainErrorKey) {
    super(key);
    this.name = 'DomainError';
  }
}

/**
 * A database whose schema version is above the last step this app knows: a newer version wrote it,
 * so it is neither read nor written, and the start screen asks for an update (decision 0034).
 */
export class NewerDatabaseError extends Error {
  constructor(
    readonly foundVersion: number,
    readonly knownVersion: number
  ) {
    super(`Database version ${foundVersion} is above the last known step ${knownVersion}`);
    this.name = 'NewerDatabaseError';
  }
}
