import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { heartsScores, withHearts } from '@/domain/rulesets/hearts/hearts';

const [a, b, c, d] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c'), toParticipantId('d')];
const players = [a, b, c, d];

describe('Hearts deal', () => {
  it('gives 26 to every other player when one takes every heart and the queen', () => {
    expect(heartsScores(players, { hearts: { [a]: 13 }, queenId: a })).toEqual({ ok: true, scores: { a: 0, b: 26, c: 26, d: 26 }, moonId: 'a' });
  });

  it('refuses a deal whose hearts do not add up to 13', () => {
    expect(heartsScores(players, { hearts: { [a]: 5, [b]: 6 }, queenId: a })).toEqual({ ok: false, reason: 'heartsCount', missing: 2 });
    expect(heartsScores(players, { hearts: { [a]: 10, [b]: 6 }, queenId: a })).toEqual({ ok: false, reason: 'heartsCount', missing: -3 });
  });
});

describe('withHearts', () => {
  it('gives no more than the deck has left', () => {
    expect(withHearts({ [a]: 12 }, b, 5)).toEqual({ a: 12, b: 1 });
    expect(withHearts({ [a]: 13 }, b, 1)).toEqual({ a: 13, b: 0 });
  });
});
