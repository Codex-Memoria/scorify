import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { heartsScores, withHearts } from '@/domain/rulesets/hearts/hearts';

const [a, b, c, d] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c'), toParticipantId('d')];
const players = [a, b, c, d];

describe('Hearts deal', () => {
  it('costs 1 per heart and 13 for the queen of spades', () => {
    expect(heartsScores(players, { hearts: { [a]: 5, [b]: 8 }, queenId: c })).toEqual({ ok: true, scores: { a: 5, b: 8, c: 13, d: 0 } });
  });

  it('gives 26 to every other player when one takes every heart and the queen', () => {
    expect(heartsScores(players, { hearts: { [a]: 13 }, queenId: a })).toEqual({ ok: true, scores: { a: 0, b: 26, c: 26, d: 26 }, moonId: 'a' });
  });

  it('takes 26 off the shooter with the variant', () => {
    expect(heartsScores(players, { hearts: { [a]: 13 }, queenId: a }, { moon: 'shooter' })).toEqual({
      ok: true,
      scores: { a: -26, b: 0, c: 0, d: 0 },
      moonId: 'a',
    });
  });

  it('is no moon without the queen', () => {
    expect(heartsScores(players, { hearts: { [a]: 13 }, queenId: b })).toEqual({ ok: true, scores: { a: 13, b: 13, c: 0, d: 0 } });
  });

  it('refuses a deal whose hearts do not add up to 13', () => {
    expect(heartsScores(players, { hearts: { [a]: 5, [b]: 6 }, queenId: a })).toEqual({ ok: false, reason: 'heartsCount', missing: 2 });
    expect(heartsScores(players, { hearts: { [a]: 10, [b]: 6 }, queenId: a })).toEqual({ ok: false, reason: 'heartsCount', missing: -3 });
  });
});

describe('withHearts', () => {
  it('gives and takes back hearts, leaving the other players theirs', () => {
    expect(withHearts({ [a]: 5, [b]: 2 }, b, 1)).toEqual({ a: 5, b: 3 });
    expect(withHearts({ [a]: 5, [b]: 2 }, a, -1)).toEqual({ a: 4, b: 2 });
  });

  it('gives no more than the deck has left', () => {
    expect(withHearts({ [a]: 12 }, b, 5)).toEqual({ a: 12, b: 1 });
    expect(withHearts({ [a]: 13 }, b, 1)).toEqual({ a: 13, b: 0 });
  });

  it('takes no more than the player holds', () => {
    expect(withHearts({ [a]: 1 }, a, -3)).toEqual({ a: 0 });
  });
});
