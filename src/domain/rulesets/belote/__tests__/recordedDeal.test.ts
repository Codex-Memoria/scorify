import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { DealRecord, GameRound } from '@/domain/game/types';
import { dealProblemOf, resultOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

const BID: DealRecord['bid'] = { contract: 100, coinche: 'none' };
const belote = aBeloteGame();
const coinche = aBeloteGame({ calculator: 'coinche' });

describe('resultOfDeal', () => {
  it('refuses a deal that does not fit the game', () => {
    expect(() => resultOfDeal(belote, aDeal({ bid: BID }), 0)).toThrow('Deal does not fit game g');
  });
});

describe('dealProblemOf', () => {
  const dealt = (index: number, deal: DealRecord, scores: Record<string, number>, held?: number): GameRound => ({
    index,
    scores: bySeat(scores),
    deal,
    ...(held === undefined ? {} : { held }),
  });

  it.each([
    ['a calculator that keeps no deal', aBeloteGame({ rules: { calculator: 'tarot' } }), aDeal(), 'deal', 'its calculator keeps no deal'],
    [
      'a table that is not two seats',
      { ...belote, participants: [...belote.participants, ...belote.participants] },
      aDeal(),
      'deal',
      'not a table of two seats',
    ],
    ['a taker that is not a seat', belote, aDeal({ taker: toParticipantId('z') }), 'deal.taker', 'names a seat not in the game'],
    ['belotes held by a stranger', belote, aDeal({ belotes: bySeat({ z: 1 }) }), 'deal.belotes', 'names a seat not in the game'],
    ['announcements made by a stranger', belote, aDeal({ announced: bySeat({ z: ['tierce'] }) }), 'deal.announced', 'names a seat not in the game'],
    ['a bid at classic Belote', belote, aDeal({ bid: BID }), 'deal.bid', 'a Belote deal has no bid'],
    ['no bid at Coinche', coinche, aDeal(), 'deal.bid', 'a Coinche deal has a bid'],
    ['sans atout at classic Belote', belote, aDeal({ trump: 'noTrump' }), 'deal.trump', 'not a suit, the only trumps of classic Belote'],
    ['tout atout at classic Belote', belote, aDeal({ trump: 'allTrump' }), 'deal.trump', 'not a suit, the only trumps of classic Belote'],
  ])('finds %s, before it scores the round', (_name, game, deal, path, reason) => {
    const round = dealt(1, deal, { a: 100, b: 62 });

    expect(dealProblemOf({ ...game, rounds: [round] }, round)).toEqual({ path, reason });
  });
});
