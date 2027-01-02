import { describe, expect, it } from '@jest/globals';
import type { SkatDeal } from '@/domain/rulesets/skat/skat';
import { mostMatadors, SKAT_BIDS, skatScore, tournamentPoints } from '@/domain/rulesets/skat/skat';

const deal = (over: Partial<SkatDeal> = {}): SkatDeal => ({
  game: 'clubs',
  matadors: 1,
  hand: false,
  tricks: 'none',
  announced: 'none',
  bid: 18,
  won: true,
  kontra: 'none',
  ...over,
});

describe('skatScore', () => {
  it.each([
    ['multiplies the suit by its matadors and the game', {}, 24],
    ['takes twice the value when the game is lost', { won: false }, -48],
    ['adds one for hand and one for a Schneider', { game: 'hearts', matadors: 2, hand: true, tricks: 'schneider' }, 50],
    ['counts an announced Schneider twice', { game: 'spades', hand: true, tricks: 'schneider', announced: 'schneider' }, 55],
    ['counts an announcement that failed as reached', { game: 'spades', hand: true, announced: 'schneider', won: false }, -110],
    ['reaches 264 on the highest grand', { game: 'grand', matadors: 4, hand: true, tricks: 'schwarz', announced: 'open' }, 264],
    ['leaves out announcements once the skat is picked up', { announced: 'schwarz' }, 24],
    ['gives a null its fixed value', { game: 'null' }, 23],
    ['gives a null hand 35', { game: 'null', hand: true }, 35],
    ['gives an open null 46', { game: 'null', announced: 'open' }, 46],
    ['takes twice an open null hand', { game: 'null', hand: true, announced: 'open', won: false }, -118],
    ['doubles a game under Kontra', { kontra: 'kontra' }, 48],
    ['doubles it again under Rekontra, lost as well as won', { kontra: 'rekontra', won: false }, -192],
  ] as const)('%s', (_rule, over, score) => {
    expect(skatScore(deal(over))).toMatchObject({ ok: true, score, overbid: false });
  });

  it('loses a game worth less than its bid at the first multiple that covers the bid', () => {
    expect(skatScore(deal({ bid: 33 }))).toEqual({ ok: true, score: -72, factors: [12, 3, 2], overbid: true });
  });

  it('refuses a null worth less than its bid, which cannot be announced', () => {
    expect(skatScore(deal({ game: 'null', bid: 24 }))).toEqual({ ok: false, error: 'nullBelowBid' });
  });
});

it.each([
  ['gives the declarer 50 for a game won', true, 4, { declarer: 50, others: 0 }],
  ['gives each opponent 40 for a game lost at a table of three', false, 3, { declarer: -50, others: 40 }],
  ['gives every other player 30 at a table of four', false, 4, { declarer: -50, others: 30 }],
] as const)('%s in a tournament', (_rule, won, seatCount, points) => {
  expect(tournamentPoints(won, seatCount)).toEqual(points);
});

it('offers the bids a game can be worth, from 18 to 264', () => {
  expect(SKAT_BIDS.slice(0, 12)).toEqual([18, 20, 22, 23, 24, 27, 30, 33, 35, 36, 40, 44]);
  expect(SKAT_BIDS.at(-1)).toBe(264);
});

it('has as many matadors as trumps, four in a grand', () => {
  expect([mostMatadors('clubs'), mostMatadors('grand')]).toEqual([11, 4]);
});
