import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { DealRecord, GameRound } from '@/domain/game/types';
import { dealProblemOf, recordedDealOf, resultOfDeal, scoreOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

const b = toParticipantId('b');
const BID: DealRecord['bid'] = { contract: 100, coinche: 'none' };
const belote = aBeloteGame();
const coinche = aBeloteGame({ calculator: 'coinche' });

describe('scoreOfDeal', () => {
  it('gives the taker and the defence what the deal scores, by seat', () => {
    expect(scoreOfDeal(belote, aDeal({ taker: b, takerPoints: 100 }), 0)).toEqual({ scores: { a: 62, b: 100 } });
  });

  it('counts the announcements of each seat at the value the trump gives them', () => {
    const jacks = aDeal({ announced: bySeat({ a: ['carreJacks'] }) });
    const aces = aDeal({ trump: 'noTrump', announced: bySeat({ a: ['carreAces'] }), bid: BID });

    expect(scoreOfDeal(belote, jacks, 0)).toEqual({ scores: { a: 300, b: 62 } });
    expect(scoreOfDeal(coinche, aces, 0)).toEqual({ scores: { a: 400, b: 62 } });
  });

  it('holds a litige for the next deal, the taker keeping its belote', () => {
    const deal = aDeal({ takerPoints: 81, belotes: bySeat({ a: 1 }), announced: bySeat({ b: ['tierce'] }) });

    expect(scoreOfDeal(belote, deal, 0)).toEqual({ scores: { a: 20, b: 101 }, held: 81 });
  });

  it('gives the points the deal before held to the winner of this one', () => {
    expect(scoreOfDeal(belote, aDeal({ takerPoints: 100 }), 81)).toEqual({ scores: { a: 181, b: 62 } });
  });

  it('carries nothing at Coinche', () => {
    expect(scoreOfDeal(coinche, aDeal({ bid: BID }), 81)).toEqual({ scores: { a: 200, b: 62 } });
  });

  it.each([
    ['the bid alone by default', {}, 250],
    ['the bid and the points made by variant', { coinche: { capotScore: 'bidPlusPoints' as const } }, 412],
  ])('scores a made capot bid at %s', (_name, rules, taker) => {
    const deal = aDeal({ capot: 'taker', takerPoints: 162, bid: { contract: 250, coinche: 'none' } });

    expect(scoreOfDeal(aBeloteGame({ calculator: 'coinche', rules }), deal, 0)).toEqual({ scores: { a: taker, b: 0 } });
  });

  it.each([
    ['a seat that is not at the table', aDeal({ taker: toParticipantId('z') })],
    ['a bid at classic Belote', aDeal({ bid: BID })],
  ])('refuses %s, which no sheet enters', (_name, deal) => {
    expect(() => scoreOfDeal(belote, deal, 0)).toThrow('Deal does not fit game g');
  });
});

describe('resultOfDeal', () => {
  it('gives whether the taker made its contract and what a litige holds, with the scores scoreOfDeal gives', () => {
    const litige = aDeal({ takerPoints: 81, belotes: bySeat({ a: 1 }), announced: bySeat({ b: ['tierce'] }) });

    expect(resultOfDeal(belote, aDeal({ takerPoints: 100 }), 0)).toEqual({ taker: 100, defense: 62, made: true });
    expect(resultOfDeal(belote, litige, 0)).toEqual({ taker: 20, defense: 101, made: false, held: 81 });
  });

  it('refuses a deal that does not fit the game', () => {
    expect(() => resultOfDeal(belote, aDeal({ bid: BID }), 0)).toThrow('Deal does not fit game g');
  });
});

describe('recordedDealOf', () => {
  const entered = { taker: toParticipantId('a'), takerPoints: 100, capot: 'none', trump: 'hearts', belotes: {}, announced: {} } as const;

  it('leaves out the belotes a seat holds none of, the announcements it made none of, and a trump not chosen', () => {
    const deal = recordedDealOf({ ...entered, trump: undefined, belotes: bySeat({ a: 0, b: 1 }), announced: bySeat({ a: [], b: ['tierce'] }) });

    expect(deal).toEqual({ taker: 'a', takerPoints: 100, capot: 'none', belotes: { b: 1 }, announced: { b: ['tierce'] } });
    expect('trump' in deal).toBe(false);
  });

  it.each([
    ['a taker capot, which has all the card points', 'taker', 120, 162],
    ['a defence capot, which has none of them', 'defense', 40, 0],
    ['no capot, which leaves the card points as counted', 'none', 40, 40],
  ] as const)('writes %s', (_name, capot, entering, written) => {
    expect(recordedDealOf({ ...entered, capot, takerPoints: entering }).takerPoints).toBe(written);
  });

  it('keeps the bid of Coinche and the order of the announcements', () => {
    const bid = { contract: 120, coinche: 'coinche' } as const;

    expect(recordedDealOf({ ...entered, bid, announced: bySeat({ a: ['fifty', 'tierce'] }) })).toMatchObject({
      bid,
      announced: { a: ['fifty', 'tierce'] },
    });
  });
});

describe('dealProblemOf', () => {
  const dealt = (index: number, deal: DealRecord, scores: Record<string, number>, held?: number): GameRound => ({
    index,
    scores: bySeat(scores),
    deal,
    ...(held === undefined ? {} : { held }),
  });

  it('finds none in a round without a deal, whatever its scores', () => {
    const typed: GameRound = { index: 1, scores: bySeat({ a: 7, b: 9 }), held: 5 };

    expect(dealProblemOf(aBeloteGame({ rounds: [typed] }), typed)).toBeUndefined();
  });

  it('finds none when the scores and the held points are those of the deal, the first deal carrying what the one before held', () => {
    const rounds = [dealt(1, aDeal({ takerPoints: 81 }), { a: 0, b: 81 }, 81), dealt(2, aDeal(), { a: 181, b: 62 })];
    const game = aBeloteGame({ rounds });

    expect(rounds.map((round) => dealProblemOf(game, round))).toEqual([undefined, undefined]);
  });

  it('finds the scores of a round that are not those of its deal', () => {
    const round = dealt(1, aDeal(), { a: 101, b: 62 });

    expect(dealProblemOf(aBeloteGame({ rounds: [round] }), round)).toEqual({ path: 'scores', reason: 'not the scores its deal gives' });
  });

  it('finds the points a litige held that the deal does not hold, or holds and the round lost', () => {
    const held = dealt(1, aDeal(), { a: 100, b: 62 }, 81);
    const lost = dealt(1, aDeal({ takerPoints: 81 }), { a: 0, b: 81 });

    expect(dealProblemOf(aBeloteGame({ rounds: [held] }), held)).toEqual({ path: 'held', reason: 'not the points its deal holds' });
    expect(dealProblemOf(aBeloteGame({ rounds: [lost] }), lost)).toEqual({ path: 'held', reason: 'not the points its deal holds' });
  });

  it('finds a round scored with the points of a litige the round before no longer holds', () => {
    const rounds = [dealt(1, aDeal({ takerPoints: 81 }), { a: 0, b: 81 }), dealt(2, aDeal(), { a: 181, b: 62 })];

    expect(dealProblemOf(aBeloteGame({ rounds }), required(rounds[1], 'the second round'))).toEqual({
      path: 'scores',
      reason: 'not the scores its deal gives',
    });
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
