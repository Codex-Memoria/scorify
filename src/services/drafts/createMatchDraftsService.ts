import type { BabyfootDraft } from '@/domain/rulesets/match/babyfoot';
import type { MatchDraft } from '@/domain/rulesets/match/match';
import { decodeBabyfootDraft, decodeMatchDraft } from '@/domain/decode/decodeDrafts';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';
import type { GameId, ParticipantId } from '@/domain/game/ids';

/** Matches counted point by point on their sheet, kept so closing the sheet or locking the phone loses nothing. */
export interface MatchDraftsService {
  /** The draft kept for a game's match; a damaged one is logged and dropped, so the sheet starts a new match. */
  load(gameId: GameId, participantIds: readonly ParticipantId[]): MatchDraft | undefined;
  /** The draft kept for a baby-foot game's match, read like `load`. */
  loadBabyfoot(gameId: GameId, participantIds: readonly ParticipantId[]): BabyfootDraft | undefined;
  /** Keeps a game's draft as it stands, replacing the one kept before. */
  save(gameId: GameId, draft: Readonly<MatchDraft | BabyfootDraft>): void;
  /** Forgets a game's draft, once its match is saved or the game is gone. */
  clear(gameId: GameId): void;
}

/** What the match drafts service is built from. */
export interface MatchDraftsServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Builds the match drafts service over the settings storage. */
export function createMatchDraftsService({ storage, errors }: MatchDraftsServiceDeps): MatchDraftsService {
  return {
    load: (gameId, participantIds) =>
      readStoredRecord({ storage, errors }, draftKey(gameId), 'Match draft', (raw) => decodeMatchDraft(raw, participantIds)),
    loadBabyfoot: (gameId, participantIds) =>
      readStoredRecord({ storage, errors }, draftKey(gameId), 'Match draft', (raw) => decodeBabyfootDraft(raw, participantIds)),
    save: (gameId, draft) => storage.set(draftKey(gameId), JSON.stringify(draft)),
    clear: (gameId) => storage.remove(draftKey(gameId)),
  };
}

/** Where a game's match draft is stored. */
function draftKey(gameId: GameId): SettingKey {
  return `match:${gameId}`;
}
