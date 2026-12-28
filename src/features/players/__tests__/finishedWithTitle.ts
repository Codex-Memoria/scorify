import type { TitleId } from '@/domain/awards/titleCatalog';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { PlayerId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { bySeat } from '@/test/seats';

/** A finished game of one seat, `playerId`'s, kept with the title `title`. */
export function finishedWithTitle(playerId: PlayerId, id: string, title: TitleId): FinishedGame {
  return {
    id: toGameId(id),
    templateId: null,
    name: 'Duel',
    rulesSnapshot: QUICK_RULES,
    participants: [{ id: toParticipantId('a'), playerId, color: 0 }],
    rounds: [{ index: 1, scores: bySeat({ a: 1 }) }],
    status: 'finished',
    endReason: 'manual',
    endedAt: 0,
    startedAt: 0,
    titles: bySeat({ a: { id: title } }),
  };
}
