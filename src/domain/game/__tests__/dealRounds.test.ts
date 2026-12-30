import { describe, expect, it } from '@jest/globals';
import { appendDeal, canRestoreRound, dealLockOf, replaceDeal } from '@/domain/game/dealRounds';
import type { DealRecord, Game, GameRound, RunningGame } from '@/domain/game/types';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { bySeat } from '@/test/seats';

const MADE = aDeal({ takerPoints: 100 });
/** Both seats at 81: the points the taker keeps with its belote are held for the next deal. */
const LITIGE = aDeal({ takerPoints: 81 });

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
  it('holds a litige that a belote and an announcement take part in, the taker keeping its belote', () => {
    const litige = aDeal({ takerPoints: 81, belotes: bySeat({ a: 1 }), announced: bySeat({ b: ['tierce'] }) });

    expect(played([litige]).rounds).toEqual([{ index: 1, scores: { a: 20, b: 101 }, held: 81, deal: litige }]);
  });
});

describe('replaceDeal', () => {
  it('takes the points of a litige off the last round when the new deal is not one', () => {
    const game = played([MADE, LITIGE]);

    expect(replaced(game, 2, MADE)[1]).toEqual({ index: 2, scores: { a: 100, b: 62 }, deal: MADE });
  });

  it('refuses a round the game has not played', () => {
    expect(() => replaceDeal(played([MADE]), 2, MADE)).toThrow('Round 2 is not in game g');
  });
});

describe('dealLockOf', () => {
  it('locks both litiges that follow each other, and lets the last one be replaced by a litige again', () => {
    const game = played([LITIGE, LITIGE, MADE]);

    expect([1, 2, 3].map((index) => dealLockOf(game, index))).toEqual(['litigeTaken', 'litigeTaken', undefined]);
    expect(replaceDeal(game, 3, LITIGE)).toMatchObject({ ok: true, rounds: [{}, {}, { held: 243 }] });
    expect(replaceDeal(game, 2, MADE)).toEqual({ ok: false, reason: 'litigeTaken' });
  });
});

describe('canRestoreRound', () => {
  it('throws for a round that leaves a gap', () => {
    expect(() => canRestoreRound(played([MADE]), { index: 4, scores: {} })).toThrow('Round 4');
  });
});
