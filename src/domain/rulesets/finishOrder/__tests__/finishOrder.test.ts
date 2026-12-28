import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import {
  finishOrderOf,
  finishOrderScores,
  isOrderComplete,
  placeOfGroup,
  placeSeat,
  seatsStillPlaying,
  unplaceSeat,
} from '@/domain/rulesets/finishOrder/finishOrder';
import { bySeat } from '@/test/seats';

const [a, b, c, d] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c'), toParticipantId('d')];
const seats = [a, b, c, d];

describe('placeOfGroup', () => {
  it('counts the seats placed before the group, so a tie leaves the next place free', () => {
    const order = [[a], [b, c], [d]];

    expect([0, 1, 2].map((index) => placeOfGroup(order, index))).toEqual([1, 2, 4]);
  });
});

describe('finishOrderScores', () => {
  it('gives each seat the number of seats minus its place', () => {
    expect(finishOrderScores(seats, [[a], [b], [c], [d]])).toEqual({ a: 3, b: 2, c: 1, d: 0 });
  });

  it('gives tied seats the same points and skips the places they share', () => {
    expect(finishOrderScores(seats, [[a], [b, c], [d]])).toEqual({ a: 3, b: 2, c: 2, d: 0 });
  });

  it('gives a tie for the last place the points of the place they share', () => {
    expect(finishOrderScores(seats, [[a], [b], [c, d]])).toEqual({ a: 3, b: 2, c: 1, d: 1 });
  });

  it('gives every seat the points of first place when all are tied', () => {
    expect(finishOrderScores(seats, [seats])).toEqual({ a: 3, b: 3, c: 3, d: 3 });
  });

  it('refuses an order that leaves a seat out rather than scoring it 0', () => {
    expect(() => finishOrderScores(seats, [[a], [b]])).toThrow('places every seat once');
  });

  it('refuses an order that places a seat twice', () => {
    expect(() => finishOrderScores(seats, [[a], [a], [b], [c]])).toThrow('places every seat once');
  });

  it('refuses an order that places someone who is not at the table', () => {
    expect(() => finishOrderScores([a, b], [[a], [toParticipantId('x')]])).toThrow('places every seat once');
  });
});

describe('finishOrderOf', () => {
  it('gives back the order whose scores these are', () => {
    const order = [[a], [b, c], [d]];

    expect(finishOrderOf(seats, finishOrderScores(seats, order))).toEqual(order);
  });

  it('leaves a seat without a score unplaced', () => {
    expect(finishOrderOf(seats, bySeat({ a: 1, b: 0 }))).toEqual([[a], [b]]);
  });
});

describe('placeSeat', () => {
  it('places a seat after the last group', () => {
    expect(placeSeat([[a]], b, false)).toEqual([[a], [b]]);
  });

  it('places a seat in the last group when tied', () => {
    expect(placeSeat([[a], [b]], c, true)).toEqual([[a], [b, c]]);
  });

  it('places a seat once, however often it is pressed', () => {
    expect(placeSeat([[a], [b]], a, false)).toEqual([[a], [b]]);
  });

  it('starts the order when a tie has nothing to tie with', () => {
    expect(placeSeat([], a, true)).toEqual([[a]]);
  });
});

describe('unplaceSeat', () => {
  it('moves the seats after it up', () => {
    expect(unplaceSeat([[a], [b], [c]], b)).toEqual([[a], [c]]);
  });

  it('keeps the rest of a tie together', () => {
    expect(unplaceSeat([[a], [b, c]], b)).toEqual([[a], [c]]);
  });

  it('leaves the order alone for a seat not placed', () => {
    expect(unplaceSeat([[a]], b)).toEqual([[a]]);
  });
});

describe('seats not yet placed', () => {
  it('lists the seats still playing in table order', () => {
    expect(seatsStillPlaying(seats, [[c], [a]])).toEqual([b, d]);
  });

  it('is complete once every seat is placed', () => {
    expect(isOrderComplete(seats, [[a], [b, c]])).toBe(false);
    expect(isOrderComplete(seats, [[a], [b, c], [d]])).toBe(true);
  });
});
