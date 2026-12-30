import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { finishOrderOf, finishOrderScores, placeSeat } from '@/domain/rulesets/finishOrder/finishOrder';
import { bySeat } from '@/test/seats';

const [a, b, c, d] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c'), toParticipantId('d')];
const seats = [a, b, c, d];

describe('finishOrderScores', () => {
  it('refuses an order that places a seat twice', () => {
    expect(() => finishOrderScores(seats, [[a], [a], [b], [c]])).toThrow('places every seat once');
  });

  it('refuses an order that places someone who is not at the table', () => {
    expect(() => finishOrderScores([a, b], [[a], [toParticipantId('x')]])).toThrow('places every seat once');
  });
});

describe('finishOrderOf', () => {
  it('leaves a seat without a score unplaced', () => {
    expect(finishOrderOf(seats, bySeat({ a: 1, b: 0 }))).toEqual([[a], [b]]);
  });
});

describe('placeSeat', () => {
  it('places a seat in the last group when tied', () => {
    expect(placeSeat([[a], [b]], c, true)).toEqual([[a], [b, c]]);
  });

  it('places a seat once, however often it is pressed', () => {
    expect(placeSeat([[a], [b]], a, false)).toEqual([[a], [b]]);
  });
});
