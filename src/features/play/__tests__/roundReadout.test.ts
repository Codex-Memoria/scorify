import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { roundReadout } from '@/features/play/utils/roundReadout';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';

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

describe('roundReadout of a Mölkky game ended by its last player in', () => {
  const miss = molkkyThrow;
  const pair = aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']);
  const placesAt = (at: number) => roundReadout(pair, at).map((r) => [r.participant.id, r.rank]);

  it('ranks on the totals before the round that ends the game, and puts the survivor first after it', () => {
    expect(placesAt(3)).toEqual([
      ['a', 1],
      ['b', 1],
    ]);
    expect(placesAt(4)).toEqual([
      ['b', 1],
      ['a', 2],
    ]);
  });
});
