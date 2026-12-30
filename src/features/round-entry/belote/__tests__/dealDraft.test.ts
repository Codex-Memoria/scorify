import { describe, expect, it } from '@jest/globals';
import { seatPair } from '@/domain/game/seats';
import type { DealRecord, GameRound } from '@/domain/game/types';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';
import { draftOfDeal, gameBeforeDeal, recordOfDraft } from '../utils/dealDraft';

const teams = required(seatPair(aBeloteGame()), 'two seats');

describe('draftOfDeal', () => {
  const [first, second] = teams;

  it.each<[string, DealRecord]>([
    ['a deal of the first team', aDeal({ taker: first.id, takerPoints: 100 })],
    ['a deal of the second team', aDeal({ taker: second.id, takerPoints: 40 })],
    ['a capot of the taker', aDeal({ taker: second.id, takerPoints: 162, capot: 'taker' })],
    ['a capot of the defence', aDeal({ taker: first.id, takerPoints: 0, capot: 'defense' })],
    [
      'a belote and announcements held by both seats',
      aDeal({ belotes: bySeat({ a: 1 }), announced: bySeat({ a: ['tierce', 'fifty'], b: ['carre'] }) }),
    ],
    ['a deal whose trump was not chosen', { taker: first.id, takerPoints: 100, capot: 'none', belotes: {}, announced: {} }],
  ])('gives back %s through recordOfDraft', (_name, record) => {
    expect(recordOfDraft(draftOfDeal(record, teams), teams, false)).toEqual(record);
  });

  it('starts a capot from an even split, and a plain deal from the split it was played with', () => {
    expect(draftOfDeal(aDeal({ taker: first.id, takerPoints: 162, capot: 'taker' }), teams)).toMatchObject({ left: 81, capot: 0 });
    expect(draftOfDeal(aDeal({ taker: second.id, takerPoints: 40 }), teams)).toMatchObject({ left: 122, capot: undefined });
  });
});

describe('gameBeforeDeal', () => {
  const rounds = [1, 2, 3].map((index): GameRound => ({ index, scores: {} }));
  const game = aBeloteGame({ rounds });

  it('keeps every round for a new deal, and those before the round corrected for a correction', () => {
    expect(gameBeforeDeal(game, undefined)).toBe(game);
    expect(gameBeforeDeal(game, 3).rounds).toEqual(rounds.slice(0, 2));
    expect(gameBeforeDeal(game, 1).rounds).toEqual([]);
  });
});
