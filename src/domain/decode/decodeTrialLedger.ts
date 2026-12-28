import { toGameId, toPlayerId } from '@/domain/game/ids';
import type { TrialLedger } from '@/domain/tour/trialLedger';
import type { Decoded } from './reader';
import { decodeStored, field, fieldsOf, listOf, optional, readString } from './reader';

/** The ledger the tour kept of its trial game, or why it is not one. */
export function decodeTrialLedger(raw: string): Decoded<TrialLedger> {
  return decodeStored(raw, 'Trial ledger', (value) => {
    const ledger = fieldsOf(value);

    return {
      gameId: field(ledger, 'gameId', (id) => toGameId(readString(id))),
      playerIds: listOf(ledger, 'playerIds', (id) => toPlayerId(readString(id))),
      ...optional(ledger, 'droppedPlayerId', (id) => toPlayerId(readString(id))),
    };
  });
}
