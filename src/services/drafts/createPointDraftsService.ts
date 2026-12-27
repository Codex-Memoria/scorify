import { decodeWaitingPresses } from '@/domain/decode/decodeDrafts';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { WaitingPresses } from '@/domain/rulesets/match/perPoint';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';
import { readStoredRecord } from '@/services/readStoredRecord';

/** The points a counter has not saved yet, kept so leaving it or locking the phone loses nothing. */
export interface PointDraftsService {
  /** The presses waiting in a game; a damaged record is logged and dropped, so the counter starts from its saved points. */
  load(gameId: GameId, participantIds: readonly ParticipantId[]): WaitingPresses | undefined;
  /** Keeps a game's waiting presses as they stand, replacing those kept before. */
  save(gameId: GameId, waiting: WaitingPresses): void;
  /** Forgets a game's waiting presses, once the game is over or gone. */
  clear(gameId: GameId): void;
}

/** What the point drafts service is built from. */
export interface PointDraftsServiceDeps {
  readonly storage: KeyValueStorage;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/** Builds the point drafts service over the settings storage. */
export function createPointDraftsService({ storage, errors }: PointDraftsServiceDeps): PointDraftsService {
  return {
    load: (gameId, participantIds) =>
      readStoredRecord({ storage, errors }, draftKey(gameId), 'Waiting points', (raw) => decodeWaitingPresses(raw, participantIds)),
    save: (gameId, waiting) => storage.set(draftKey(gameId), JSON.stringify(waiting)),
    clear: (gameId) => storage.remove(draftKey(gameId)),
  };
}

/** Where a game's waiting presses are stored. */
function draftKey(gameId: GameId): SettingKey {
  return `points:${gameId}`;
}
