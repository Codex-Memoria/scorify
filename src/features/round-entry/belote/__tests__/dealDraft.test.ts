import { describe, expect, it } from '@jest/globals';
import { seatPair } from '@/domain/game/seats';
import type { DealRecord, GameRound } from '@/domain/game/types';
import { aBeloteGame } from '@/test/aBeloteGame';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';
import { draftOfDeal, gameBeforeDeal, initialDraftOf, NEW_DEAL_DRAFT, recordOfDraft } from '../utils/dealDraft';

const teams = required(seatPair(aBeloteGame()), 'two seats');
const BID: DealRecord['bid'] = { contract: 120, coinche: 'coinche' };

describe('recordOfDraft', () => {
  it('has no deal until a team takes', () => {
    expect(recordOfDraft(NEW_DEAL_DRAFT, teams, false)).toBeUndefined();
  });

  it('gives the taker the card points of its own side of the split', () => {
    const [, second] = teams;

    expect(recordOfDraft({ ...NEW_DEAL_DRAFT, takerId: second.id, left: 40 }, teams, false)).toMatchObject({ taker: second.id, takerPoints: 122 });
  });

  it('writes a capot as the side that made it, and the card points it gives', () => {
    const [first, second] = teams;

    expect(recordOfDraft({ ...NEW_DEAL_DRAFT, takerId: first.id, capot: 1 }, teams, false)).toMatchObject({ capot: 'defense', takerPoints: 0 });
    expect(recordOfDraft({ ...NEW_DEAL_DRAFT, takerId: second.id, capot: 1 }, teams, false)).toMatchObject({ capot: 'taker', takerPoints: 162 });
  });

  it('keeps the bid at Coinche only', () => {
    const [first] = teams;
    const draft = { ...NEW_DEAL_DRAFT, takerId: first.id, contract: 120, coinche: 'coinche' } as const;

    expect(recordOfDraft(draft, teams, true)?.bid).toEqual(BID);
    expect(recordOfDraft(draft, teams, false)).not.toHaveProperty('bid');
  });
});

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

  it.each([
    ['a coinche', BID],
    ['a surcoinche', { contract: 250, coinche: 'surcoinche' }],
  ] as const)('gives back the bid of %s', (_name, bid) => {
    const record = aDeal({ bid });

    expect(recordOfDraft(draftOfDeal(record, teams), teams, true)).toEqual(record);
  });

  it('starts a capot from an even split, and a plain deal from the split it was played with', () => {
    expect(draftOfDeal(aDeal({ taker: first.id, takerPoints: 162, capot: 'taker' }), teams)).toMatchObject({ left: 81, capot: 0 });
    expect(draftOfDeal(aDeal({ taker: second.id, takerPoints: 40 }), teams)).toMatchObject({ left: 122, capot: undefined });
  });
});

describe('initialDraftOf', () => {
  const round = (index: number, deal?: DealRecord): GameRound => ({ index, scores: {}, ...(deal ? { deal } : {}) });
  const game = aBeloteGame({ rounds: [round(1, aDeal({ takerPoints: 90 })), round(2)] });

  it('is the deal of the round corrected', () => {
    expect(initialDraftOf(game, 1)).toEqual(draftOfDeal(aDeal({ takerPoints: 90 }), teams));
  });

  it.each([
    ['no round is corrected', game, undefined],
    ['the round keeps no deal', game, 2],
    ['there is no such round', game, 9],
    ['there is no game', undefined, 1],
  ])('is a new deal when %s', (_name, of, index) => {
    expect(initialDraftOf(of, index)).toBe(NEW_DEAL_DRAFT);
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
