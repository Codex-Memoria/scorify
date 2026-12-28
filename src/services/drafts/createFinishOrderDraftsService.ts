import { decodeFinishOrder } from '@/domain/decode/decodeDrafts';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { FinishOrder } from '@/domain/rulesets/finishOrder/finishOrder';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** The seats placed so far on a finish order sheet, kept so closing the sheet or locking the phone loses nothing. */
export interface FinishOrderDraftsService {
  /** The order kept for a game; a damaged one is logged and dropped, so the sheet starts with no seat placed. */
  load(gameId: GameId, participantIds: readonly ParticipantId[]): FinishOrder | undefined;
  /** Keeps a game's order as it stands, replacing the one kept before. */
  save(gameId: GameId, order: FinishOrder): void;
  /** Forgets a game's order, once the game is saved with it or is gone. */
  clear(gameId: GameId): void;
}

/** What the finish order drafts service is built from. */
export interface FinishOrderDraftsServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Builds the finish order drafts service over the settings storage. */
export function createFinishOrderDraftsService({ storage, errors }: FinishOrderDraftsServiceDeps): FinishOrderDraftsService {
  return {
    load: (gameId, participantIds) =>
      readStoredRecord({ storage, errors }, draftKey(gameId), 'Finish order', (raw) => decodeFinishOrder(raw, participantIds)),
    save: (gameId, order) => storage.set(draftKey(gameId), JSON.stringify({ order })),
    clear: (gameId) => storage.remove(draftKey(gameId)),
  };
}

/** Where a game's finish order is stored. */
function draftKey(gameId: GameId): SettingKey {
  return `order:${gameId}`;
}
