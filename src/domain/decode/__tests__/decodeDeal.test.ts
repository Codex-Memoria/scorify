import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import { decodeDeal } from '@/domain/decode/decodeDeal';
import { decodeGame } from '@/domain/decode/decodeGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { CoincheVariants, DealRecord } from '@/domain/game/types';
import { scoreOfDeal } from '@/domain/rulesets/belote/recordedDeal';
import { aBeloteGame } from '@/test/aBeloteGame';

/** The refusal's message, or null for a record that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

const seats = [
  { id: 'a', guestName: 'Ana', color: 0 },
  { id: 'b', guestName: 'Ben', color: 1 },
];

const HEARTS_ANNOUNCEMENTS = 'tierce, fifty, hundred, carre, carreNines, carreJacks';

/** Ana takes 100 card points and a tierce, Ben holds the belote: 120 against 82. */
const deal = { taker: 'a', takerPoints: 100, capot: 'none', trump: 'hearts', belotes: { b: 1 }, announced: { a: ['tierce'] } };
const BELOTE = { calculator: 'belote' };
const COINCHE = { calculator: 'coinche' };
const BID = { contract: 100, coinche: 'none' };

/** A running two-seat game whose rounds are `rounds`, under the rules `rules`. */
function gameOf(rounds: readonly Record<string, unknown>[], rules: Record<string, unknown> = BELOTE): Record<string, unknown> {
  return {
    id: 'g1',
    templateId: null,
    name: 'Test',
    rulesSnapshot: { ...QUICK_RULES, ...rules },
    participants: seats,
    rounds: rounds.map((round, i) => ({ index: i + 1, ...round })),
    status: 'running',
    startedAt: 1,
  };
}

/** A game whose only round was dealt from `dealt` and scored `scores`. */
const dealtGame = (
  dealt: Record<string, unknown>,
  scores: Readonly<Record<string, number>> = { a: 120, b: 82 },
  rules: Record<string, unknown> = BELOTE
) => gameOf([{ scores, deal: dealt }], rules);

describe('the deal a round keeps', () => {
  it.each([
    ['a Belote deal as it was written', deal, { a: 120, b: 82 }],
    ['a deal with no trump chosen', { taker: 'a', takerPoints: 100, capot: 'none', belotes: {}, announced: {} }, { a: 100, b: 62 }],
    ['a taker capot, which has all the card points', { ...deal, takerPoints: 162, capot: 'taker', belotes: {}, announced: {} }, { a: 252, b: 0 }],
    ['a defence capot, which has none of them', { ...deal, takerPoints: 0, capot: 'defense', belotes: {}, announced: {} }, { a: 0, b: 252 }],
  ])('is kept in %s', (_name, dealt, scores) => {
    const record = dealtGame(dealt, scores);

    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });

  it.each([
    ['its bid', { ...deal, belotes: {}, announced: {}, bid: BID }, { a: 200, b: 62 }],
    [
      'sans atout, whose dearest carré is the aces',
      { ...deal, trump: 'noTrump', belotes: {}, announced: { b: ['carreAces'] }, bid: BID },
      { a: 0, b: 460 },
    ],
    ['tout atout, with its four belotes shared', { ...deal, trump: 'allTrump', belotes: { a: 3, b: 1 }, bid: BID }, { a: 280, b: 82 }],
  ])('is kept in Coinche with %s', (_name, dealt, scores) => {
    const record = dealtGame(dealt, scores, COINCHE);

    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });

  it('leaves out the belotes a seat holds none of and the announcements it made none of, which a sheet may have left in', () => {
    const decoded = decodeGame(dealtGame({ ...deal, belotes: { a: 0, b: 1 }, announced: { a: ['tierce'], b: [] } }));

    expect(decoded).toEqual({ ok: true, value: dealtGame(deal) });
  });

  it('keeps eight announcements of a seat, the most it reads', () => {
    const record = dealtGame({ ...deal, announced: { a: Array(8).fill('tierce') } }, { a: 282, b: 82 });

    expect(decodeGame(record).ok).toBe(true);
  });

  it('reads a round that has no deal as one that was typed', () => {
    const record = gameOf([{ scores: { a: 7, b: 9 }, held: 81 }]);

    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });

  it.each([
    ['card points above 162', { ...deal, takerPoints: 163 }, 'rounds[0].deal.takerPoints: not a whole number from 0 to 162'],
    ['negative card points', { ...deal, takerPoints: -1 }, 'rounds[0].deal.takerPoints: not a whole number from 0 to 162'],
    ['fractional card points', { ...deal, takerPoints: 100.5 }, 'rounds[0].deal.takerPoints: not a whole number from 0 to 162'],
    ['card points written as text', { ...deal, takerPoints: '100' }, 'rounds[0].deal.takerPoints: not a whole number from 0 to 162'],
    [
      'card points under their former name',
      { ...deal, takerPoints: undefined, points: 100 },
      'rounds[0].deal.takerPoints: not a whole number from 0 to 162',
    ],
    ['a capot that is not a side', { ...deal, capot: 'both' }, 'rounds[0].deal.capot: not one of taker, defense, none'],
    ['a taker capot short of the 162 points', { ...deal, capot: 'taker' }, 'rounds[0].deal.takerPoints: not the card points a capot gives'],
    ['a defence capot with card points', { ...deal, capot: 'defense' }, 'rounds[0].deal.takerPoints: not the card points a capot gives'],
    ['a trump that is not one', { ...deal, trump: 'stars' }, 'rounds[0].deal.trump: not one of hearts, diamonds, spades, clubs, noTrump, allTrump'],
    ['a taker that is not text', { ...deal, taker: 3 }, 'rounds[0].deal.taker: not text'],
    ['no taker', { ...deal, taker: undefined }, 'rounds[0].deal.taker: not text'],
    ['a negative belote count', { ...deal, belotes: { b: -1 } }, 'rounds[0].deal.belotes.b: not a whole number from 0 to 4'],
    ['a belote count that is not whole', { ...deal, belotes: { b: 0.5 } }, 'rounds[0].deal.belotes.b: not a whole number from 0 to 4'],
    ['two belotes at a suit, which has one', { ...deal, belotes: { a: 1, b: 1 } }, 'rounds[0].deal.belotes: more belotes than the trump has'],
    [
      'a belote at sans atout, which has none',
      { ...deal, trump: 'noTrump', announced: {}, belotes: { b: 1 } },
      'rounds[0].deal.belotes: more belotes than the trump has',
    ],
    [
      'five belotes at tout atout',
      { ...deal, trump: 'allTrump', belotes: { a: 3, b: 2 } },
      'rounds[0].deal.belotes: more belotes than the trump has',
    ],
    [
      'more announcements than a seat can hold',
      { ...deal, announced: { a: Array(9).fill('tierce') } },
      'rounds[0].deal.announced.a: more than 8 announcements',
    ],
    ['an announcement nobody knows', { ...deal, announced: { a: ['quinte'] } }, `rounds[0].deal.announced.a[0]: not one of ${HEARTS_ANNOUNCEMENTS}`],
    [
      'a carré the trump does not value apart',
      { ...deal, announced: { a: ['carreAces'] } },
      `rounds[0].deal.announced.a[0]: not one of ${HEARTS_ANNOUNCEMENTS}`,
    ],
    ['announcements that are not a list', { ...deal, announced: { a: 'tierce' } }, 'rounds[0].deal.announced.a: not a list'],
    ['a key no reader takes', { ...deal, extra: 1 }, 'rounds[0].deal.extra: not a field this version knows'],
  ])('is refused with %s', (_name, dealt, message) => {
    expect(refusal(decodeGame(dealtGame(dealt)))).toBe(message);
  });

  it.each([
    [
      'a contract that is not a bid',
      { contract: 85, coinche: 'none' },
      'rounds[0].deal.bid.contract: not one of 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 250',
    ],
    ['a coinche level nobody calls', { contract: 100, coinche: 'triple' }, 'rounds[0].deal.bid.coinche: not a value this version knows'],
    ['a bid without its coinche level', { contract: 100 }, 'rounds[0].deal.bid.coinche: not a value this version knows'],
    ['a key no reader takes', { ...BID, extra: 1 }, 'rounds[0].deal.bid.extra: not a field this version knows'],
  ])('refuses a bid with %s', (_name, bid, message) => {
    expect(refusal(decodeGame(dealtGame({ ...deal, bid }, undefined, COINCHE)))).toBe(message);
  });
});

describe('a deal and the game that holds it', () => {
  it.each([
    ['a calculator that keeps no deal', dealtGame(deal, undefined, { calculator: 'tarot' }), 'rounds[0].deal: its calculator keeps no deal'],
    ['free entry, which keeps none', dealtGame(deal, undefined, {}), 'rounds[0].deal: its calculator keeps no deal'],
    [
      'a table that is not two seats',
      { ...dealtGame(deal), participants: [...seats, { id: 'c', guestName: 'Cleo', color: 2 }] },
      'rounds[0].deal: not a table of two seats',
    ],
    ['a taker that is not a seat', dealtGame({ ...deal, taker: 'z' }), 'rounds[0].deal.taker: names a seat not in the game'],
    ['belotes held by a stranger', dealtGame({ ...deal, belotes: { z: 1 } }), 'rounds[0].deal.belotes: names a seat not in the game'],
    [
      'announcements made by a stranger',
      dealtGame({ ...deal, announced: { z: ['tierce'] } }),
      'rounds[0].deal.announced: names a seat not in the game',
    ],
    ['a bid at classic Belote', dealtGame({ ...deal, bid: BID }), 'rounds[0].deal.bid: a Belote deal has no bid'],
    ['no bid at Coinche', dealtGame(deal, undefined, COINCHE), 'rounds[0].deal.bid: a Coinche deal has a bid'],
    [
      'sans atout at classic Belote',
      dealtGame({ ...deal, trump: 'noTrump', belotes: {}, announced: {} }),
      'rounds[0].deal.trump: not a suit, the only trumps of classic Belote',
    ],
  ])('refuses %s', (_name, record, message) => {
    expect(refusal(decodeGame(record))).toBe(message);
  });

  it('keeps a game whose seats were put in another order', () => {
    const record = { ...dealtGame({ ...deal, taker: 'b', belotes: { a: 1 }, announced: {} }, { a: 82, b: 100 }), participants: [...seats].reverse() };

    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });
});

describe('a deal the scoring no longer gives the scores of its round', () => {
  const capot = {
    taker: 'a',
    takerPoints: 162,
    capot: 'taker',
    trump: 'hearts',
    belotes: {},
    announced: {},
    bid: { contract: 250, coinche: 'none' },
  };
  const made = {
    taker: 'a',
    takerPoints: 104,
    capot: 'none',
    trump: 'hearts',
    belotes: {},
    announced: { b: ['tierce'] },
    bid: { contract: 100, coinche: 'none' },
  };

  /** What the deal scores at a Coinche table played by `variants`. */
  const scoresUnder = (dealt: Record<string, unknown>, variants: CoincheVariants): Readonly<Record<string, number>> =>
    scoreOfDeal(aBeloteGame({ calculator: 'coinche', rules: { coinche: variants } }), dealt as unknown as DealRecord, 0).scores;

  it.each<[string, Record<string, unknown>, CoincheVariants]>([
    ['capotScore', capot, { capotScore: 'bidPlusPoints' }],
    ['roundToTen', made, { roundToTen: true }],
    ['madeScore', made, { madeScore: 'bidOnly' }],
  ])('is read as the round was played when the variant %s has changed since', (_name, dealt, changed) => {
    const played = scoresUnder(dealt, {});
    const record = dealtGame(dealt, played, { ...COINCHE, coinche: changed });

    expect(scoresUnder(dealt, changed)).not.toEqual(played);
    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });

  it.each([
    ['scores the deal does not give', [{ scores: { a: 121, b: 82 }, deal }]],
    ['points held that the deal does not hold', [{ scores: { a: 120, b: 82 }, held: 81, deal }]],
    [
      'points a litige no longer holds for the deal that took them',
      [
        { scores: { a: 0, b: 81 }, deal: { ...deal, takerPoints: 81, belotes: {}, announced: {} } },
        { scores: { a: 181, b: 62 }, deal: { ...deal, belotes: {}, announced: {} } },
      ],
    ],
  ])('is read with %s', (_name, rounds) => {
    const record = gameOf(rounds);

    expect(decodeGame(record)).toEqual({ ok: true, value: record });
  });
});

describe('decodeDeal', () => {
  it('reads a deal on its own, and refuses one a stored game could not hold', () => {
    expect(decodeDeal(deal)).toEqual({ ok: true, value: deal });
    expect(refusal(decodeDeal({ ...deal, takerPoints: 163 }))).toBe('takerPoints: not a whole number from 0 to 162');
  });
});
