import { describe, expect, it } from '@jest/globals';
import { appendDeal, canRestoreRound, dealLockOf, replaceDeal } from '@/domain/game/dealRounds';
import { toParticipantId } from '@/domain/game/ids';
import { removeRound, withRounds } from '@/domain/game/rounds';
import type { DealRecord, Game, GameRound, Rules, RunningGame } from '@/domain/game/types';
import { dealProblemOf } from '@/domain/rulesets/belote/recordedDeal';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

const MADE = aDeal({ takerPoints: 100 });
/** Both seats at 81: the points the taker keeps with its belote are held for the next deal. */
const LITIGE = aDeal({ takerPoints: 81 });
const BID: DealRecord['bid'] = { contract: 100, coinche: 'none' };
const CAPOT = aDeal({ capot: 'taker', takerPoints: 162, bid: { contract: 250, coinche: 'none' } });

/** A game of `deals` played one after the other. */
function played(deals: readonly DealRecord[], options: Parameters<typeof aBeloteGame>[0] = {}): RunningGame {
  return deals.reduce<RunningGame>((game, deal) => ({ ...game, rounds: appendDeal(game, deal) }), aBeloteGame(options));
}

/** The rounds `replaceDeal` gives, or the test fails on its refusal. */
function replaced(game: Readonly<Game>, index: number, deal: DealRecord): GameRound[] {
  const edit = replaceDeal(game, index, deal);
  if (!edit.ok) throw new Error(`Round ${index} was refused: ${edit.reason}`);
  return edit.rounds;
}

describe('appendDeal', () => {
  it('adds a round scored from the deal, which it keeps', () => {
    const [round] = appendDeal(aBeloteGame(), MADE);

    expect(round).toEqual({ index: 1, scores: { a: 100, b: 62 }, deal: MADE });
  });

  it('holds the points of a litige on the round, and gives them to the winner of the next one', () => {
    const game = played([LITIGE]);

    expect(game.rounds).toEqual([{ index: 1, scores: { a: 0, b: 81 }, held: 81, deal: LITIGE }]);
    expect(appendDeal(game, MADE)[1]).toEqual({ index: 2, scores: { a: 181, b: 62 }, deal: MADE });
  });

  it('holds a litige that a belote and an announcement take part in, the taker keeping its belote', () => {
    const litige = aDeal({ takerPoints: 81, belotes: bySeat({ a: 1 }), announced: bySeat({ b: ['tierce'] }) });

    expect(played([litige]).rounds).toEqual([{ index: 1, scores: { a: 20, b: 101 }, held: 81, deal: litige }]);
  });

  it('passes the points of two litiges in a row to the first deal that is not one', () => {
    const game = played([LITIGE, LITIGE, MADE]);

    expect(game.rounds.map(({ scores, held }) => ({ scores, held }))).toEqual([
      { scores: { a: 0, b: 81 }, held: 81 },
      { scores: { a: 0, b: 81 }, held: 162 },
      { scores: { a: 262, b: 62 }, held: undefined },
    ]);
  });

  it('carries nothing at Coinche', () => {
    const game = played([aDeal({ bid: BID })], { calculator: 'coinche' });

    expect(appendDeal(game, aDeal({ bid: BID }))[1]).toMatchObject({ scores: { a: 200, b: 62 } });
  });
});

describe('replaceDeal', () => {
  it('scores the last round again from its new deal, with the points the round before held', () => {
    const game = played([LITIGE, MADE]);
    const other = aDeal({ taker: toParticipantId('b'), takerPoints: 90 });

    expect(replaced(game, 2, other)[1]).toEqual({ index: 2, scores: { a: 72, b: 171 }, deal: other });
  });

  it('keeps the other rounds as they are when it replaces one in the middle', () => {
    const game = played([MADE, aDeal({ takerPoints: 120 }), MADE]);
    const other = aDeal({ takerPoints: 110 });

    const rounds = replaced(game, 2, other);

    expect(rounds[0]).toBe(game.rounds[0]);
    expect(rounds[1]).toEqual({ index: 2, scores: { a: 110, b: 52 }, deal: other });
    expect(rounds[2]).toBe(game.rounds[2]);
  });

  it('takes the points of a litige off the last round when the new deal is not one', () => {
    const game = played([MADE, LITIGE]);

    expect(replaced(game, 2, MADE)[1]).toEqual({ index: 2, scores: { a: 100, b: 62 }, deal: MADE });
  });

  it('holds the points of a litige on the last round when the new deal is one', () => {
    const game = played([MADE, MADE]);

    expect(replaced(game, 2, LITIGE)[1]).toEqual({ index: 2, scores: { a: 0, b: 81 }, held: 81, deal: LITIGE });
  });

  it('refuses a round whose litige a later round took, which would then count them twice or lose them', () => {
    const game = played([LITIGE, MADE]);

    expect(replaceDeal(game, 1, MADE)).toEqual({ ok: false, reason: 'litigeTaken' });
  });

  it('refuses a deal that is a litige on a round before the last, which holds them for the round after', () => {
    const game = played([MADE, MADE]);

    expect(replaceDeal(game, 1, LITIGE)).toEqual({ ok: false, reason: 'litigeNotLast' });
  });

  it('refuses a round that was typed by hand, which has no deal to replace', () => {
    const typed: GameRound = { index: 1, scores: bySeat({ a: 12, b: 7 }) };

    expect(replaceDeal({ ...aBeloteGame(), rounds: [typed] }, 1, MADE)).toEqual({ ok: false, reason: 'noDeal' });
  });

  it('refuses a round the game has not played', () => {
    expect(() => replaceDeal(played([MADE]), 2, MADE)).toThrow('Round 2 is not in game g');
  });

  it('keeps every deal holding with its round, whichever one is replaced', () => {
    const game = played([MADE, aDeal({ takerPoints: 120 }), LITIGE]);

    const rounds = replaced(game, 2, aDeal({ takerPoints: 140 }));

    expect(rounds.map((round) => dealProblemOf({ ...game, rounds }, round))).toEqual([undefined, undefined, undefined]);
  });

  it.each([
    ['the bid alone by default', {}, 250],
    ['the bid and the points made by variant', { coinche: { capotScore: 'bidPlusPoints' } satisfies Rules['coinche'] }, 412],
  ])('scores a made capot bid at %s', (_name, rules, scored) => {
    const game = played([aDeal({ bid: BID })], { calculator: 'coinche', rules });

    expect(replaced(game, 1, CAPOT)[0]).toMatchObject({ scores: { a: scored, b: 0 } });
  });

  it('refuses a round the scoring no longer gives its scores, which is corrected by hand and keeps them', () => {
    // A capot made at 412 under the rule that has since become the variant `bidPlusPoints`.
    const before: GameRound = { index: 1, scores: bySeat({ a: 412, b: 0 }), deal: CAPOT };
    const game: RunningGame = { ...aBeloteGame({ calculator: 'coinche' }), rounds: [before] };

    expect(dealProblemOf(game, before)).toEqual({ path: 'scores', reason: 'not the scores its deal gives' });
    expect(replaceDeal(game, 1, CAPOT)).toEqual({ ok: false, reason: 'diverged' });
  });

  it('refuses a litige before the last round whichever deal was entered, and only that one', () => {
    const game = played([MADE, MADE, MADE]);

    expect([MADE, LITIGE, MADE].map((deal) => replaceDeal(game, 2, deal))).toMatchObject([
      { ok: true },
      { ok: false, reason: 'litigeNotLast' },
      { ok: true },
    ]);
    expect(replaceDeal(game, 3, LITIGE)).toMatchObject({ ok: true });
  });
});

describe('dealLockOf', () => {
  it.each([
    ['the last round', [MADE, MADE], 2, undefined],
    ['a round in the middle that holds nothing', [MADE, MADE, MADE], 2, undefined],
    ['the last round, which holds a litige', [MADE, LITIGE], 2, undefined],
    ['the last round, which took a litige', [LITIGE, MADE], 2, undefined],
    ['a round before the last that holds a litige', [LITIGE, MADE], 1, 'litigeTaken'],
    ['a round in the middle that took a litige', [LITIGE, MADE, MADE], 2, undefined],
  ] as const)('says of %s that nothing locks it: %s', (_name, deals, index, lock) => {
    expect(dealLockOf(played(deals), index)).toBe(lock);
  });

  it('locks both litiges that follow each other, and lets the last one be replaced by a litige again', () => {
    const game = played([LITIGE, LITIGE, MADE]);

    expect([1, 2, 3].map((index) => dealLockOf(game, index))).toEqual(['litigeTaken', 'litigeTaken', undefined]);
    expect(replaceDeal(game, 3, LITIGE)).toMatchObject({ ok: true, rounds: [{}, {}, { held: 243 }] });
    expect(replaceDeal(game, 2, MADE)).toEqual({ ok: false, reason: 'litigeTaken' });
  });

  it('says a round typed by hand, or one the game does not have, has no deal', () => {
    const typed: GameRound = { index: 1, scores: bySeat({ a: 12, b: 7 }) };

    expect(dealLockOf({ ...aBeloteGame(), rounds: [typed] }, 1)).toBe('noDeal');
    expect(dealLockOf(played([MADE]), 2)).toBe('noDeal');
    expect(dealLockOf(played([MADE]), 0)).toBe('noDeal');
  });

  it('says a round whose deal no longer gives its scores has diverged, whether or not it holds a litige', () => {
    const game = played([LITIGE, MADE]);
    const rescored = { ...game, rulesSnapshot: { ...game.rulesSnapshot, belote: { roundToTen: true } } };

    expect([1, 2].map((index) => dealLockOf(rescored, index))).toEqual(['diverged', 'diverged']);
  });

  it('agrees with what replaceDeal does of a deal that is no litige, for every round', () => {
    const game = played([LITIGE, MADE, MADE, LITIGE]);

    for (const { index } of game.rounds) expect(replaceDeal(game, index, MADE).ok).toBe(dealLockOf(game, index) === undefined);
  });
});

describe('canRestoreRound', () => {
  it('lets a round back where nothing came after it', () => {
    const game = played([MADE, MADE]);

    expect(canRestoreRound({ ...game, rounds: game.rounds.slice(0, 1) }, required(game.rounds[1], 'the second round'))).toBe(true);
  });

  it('lets a round back among rounds whose deals keep what they carry', () => {
    const game = played([MADE, MADE, MADE]);

    expect(canRestoreRound({ ...game, rounds: removeRound(game.rounds, 2) }, required(game.rounds[1], 'the second round'))).toBe(true);
  });

  it('refuses a round that would hand the round after it points it did not count', () => {
    const [litige, took] = played([LITIGE, MADE]).rounds;
    // The round that took the litige's points was deleted, then a deal took them again.
    const base = { ...aBeloteGame(), rounds: [required(litige, 'the litige')] };
    const since = { ...base, rounds: appendDeal(base, MADE) };

    expect(canRestoreRound(since, required(took, 'the round that took it'))).toBe(false);
  });

  it('is not stopped by a deal that did not hold before', () => {
    const stale: GameRound = { index: 1, scores: bySeat({ a: 1, b: 2 }), deal: MADE };
    const game: RunningGame = { ...aBeloteGame(), rounds: [stale] };

    expect(canRestoreRound(game, { index: 1, scores: bySeat({ a: 100, b: 62 }), deal: MADE })).toBe(true);
  });

  it('throws for a round that leaves a gap', () => {
    expect(() => canRestoreRound(played([MADE]), { index: 4, scores: {} })).toThrow('Round 4');
  });
});

describe('the end of a game whose deal is replaced, which follows the rounds as free entry does', () => {
  const rules = { targetScore: 200 };

  it('ends the game when the new deal takes a total to the target', () => {
    const game = played([MADE], { rules });

    const next = withRounds(game, replaced(game, 1, aDeal({ capot: 'taker', takerPoints: 162 })), 5);

    expect(next).toMatchObject({ status: 'finished', endReason: 'target', endedAt: 5 });
  });

  it('opens a finished game again when the new deal leaves every total under the target', () => {
    const game = played([MADE, MADE], { rules });
    const finished = withRounds(game, game.rounds, 1);

    const next = withRounds(finished, replaced(finished, 2, aDeal({ takerPoints: 90 })), 9);

    expect(finished.status).toBe('finished');
    expect(next.status).toBe('running');
  });

  it('keeps the time a finished game ended when the new deal still ends it', () => {
    const game = played([MADE, MADE], { rules });
    const finished = withRounds(game, game.rounds, 1);

    expect(withRounds(finished, replaced(finished, 2, aDeal({ takerPoints: 120 })), 9)).toMatchObject({ status: 'finished', endedAt: 1 });
  });
});
