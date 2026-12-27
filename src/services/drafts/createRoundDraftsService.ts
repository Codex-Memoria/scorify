import { decodeTypedRound } from '@/domain/decode/decodeDrafts';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { TypedRound } from '@/domain/game/typedRound';
import { isTypedFor } from '@/domain/game/typedRound';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** Scores typed on the free round sheet, kept at every keystroke so closing the sheet or locking the phone loses nothing. */
export interface RoundDraftsService {
  /**
   * The scores kept for a game's round `roundNumber` (entered, or corrected when `editing`);
   * a damaged draft is logged and dropped, one kept for another round is ignored.
   */
  load(gameId: GameId, participantIds: readonly ParticipantId[], roundNumber: number, editing: boolean): TypedRound | undefined;
  /** Keeps a game's typed scores as they stand, replacing the ones kept before. */
  save(gameId: GameId, typed: Readonly<TypedRound>): void;
  /** Forgets a game's typed scores, once the round is saved or the game is gone. */
  clear(gameId: GameId): void;
}

/** What the round drafts service is built from. */
export interface RoundDraftsServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Builds the round drafts service over the settings storage. */
export function createRoundDraftsService({ storage, errors }: RoundDraftsServiceDeps): RoundDraftsService {
  return {
    load: (gameId, participantIds, roundNumber, editing) => {
      const typed = readStoredRecord({ storage, errors }, draftKey(gameId), 'Round draft', (raw) => decodeTypedRound(raw, participantIds));
      return typed && isTypedFor(typed, roundNumber, editing) ? typed : undefined;
    },
    save: (gameId, typed) => storage.set(draftKey(gameId), JSON.stringify(typed)),
    clear: (gameId) => storage.remove(draftKey(gameId)),
  };
}

/** Where a game's typed round is stored. */
function draftKey(gameId: GameId): SettingKey {
  return `round:${gameId}`;
}
