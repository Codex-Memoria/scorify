import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { roundReadout } from '@/features/play/utils/roundReadout';

const ana = { id: toParticipantId('ana'), guestName: 'Ana', color: 0 };
const ben = { id: toParticipantId('ben'), guestName: 'Ben', color: 1 };
const game = {
  participants: [ana, ben],
  rounds: [
    { index: 1, scores: { [ana.id]: 30, [ben.id]: 10 } },
    { index: 2, scores: { [ana.id]: -5, [ben.id]: 40 } },
  ],
  rulesSnapshot: QUICK_RULES,
};

describe('roundReadout', () => {
  it('ranks the seats as they stood after the chosen round, with its score and their total then', () => {
    expect(roundReadout(game, 0).map((r) => [r.participant.guestName, r.rank, r.roundScore, r.total])).toEqual([
      ['Ana', 1, 30, 30],
      ['Ben', 2, 10, 10],
    ]);
    expect(roundReadout(game, 1).map((r) => [r.participant.guestName, r.rank, r.roundScore, r.total])).toEqual([
      ['Ben', 1, 40, 50],
      ['Ana', 2, -5, 25],
    ]);
  });
});
