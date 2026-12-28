import { decodeTypedSheet } from '@/domain/decode/decodeDrafts';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { TypedSheet } from '@/domain/game/typedSheet';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** What is typed on the end-of-game sheet, kept at every keystroke. */
export interface SheetDraftsService {
  /** What is kept for a game; a damaged draft is logged and dropped, one of the other kind (`editing`) is ignored. */
  load(gameId: GameId, participantIds: readonly ParticipantId[], editing: boolean): TypedSheet | undefined;
  /** Keeps a game's typed sheet as it stands, replacing the one kept before. */
  save(gameId: GameId, typed: Readonly<TypedSheet>): void;
  /** Forgets a game's typed sheet, once it is saved or the game is gone. */
  clear(gameId: GameId): void;
}

/** What the sheet drafts service is built from. */
export interface SheetDraftsServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Builds the sheet drafts service over the settings storage. */
export function createSheetDraftsService({ storage, errors }: SheetDraftsServiceDeps): SheetDraftsService {
  return {
    load: (gameId, participantIds, editing) => {
      const typed = readStoredRecord({ storage, errors }, draftKey(gameId), 'Sheet draft', (raw) => decodeTypedSheet(raw, participantIds));
      return typed?.editing === editing ? typed : undefined;
    },
    save: (gameId, typed) => storage.set(draftKey(gameId), JSON.stringify(typed)),
    clear: (gameId) => storage.remove(draftKey(gameId)),
  };
}

/** Where a game's typed sheet is stored. */
function draftKey(gameId: GameId): SettingKey {
  return `sheet:${gameId}`;
}
