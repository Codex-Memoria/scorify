import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { finisherDoubled, gridComplete, nextEmptyCard, skyjoScores, totalPossible } from '@/domain/rulesets/skyjo/skyjo';

describe('Skyjo round', () => {
  const [a, b] = [toParticipantId('a'), toParticipantId('b')];

  it('keeps the finisher’s score when they are strictly alone with the lowest total', () => {
    expect(skyjoScores({ finisherId: a, totals: { [a]: 5, [b]: 9 } })).toEqual({ a: 5, b: 9 });
  });

  it('doubles a positive finisher’s score when someone has less, or as little', () => {
    expect(skyjoScores({ finisherId: a, totals: { [a]: 12, [b]: 9 } })).toEqual({ a: 24, b: 9 });
    expect(skyjoScores({ finisherId: a, totals: { [a]: 10, [b]: 10 } })).toEqual({ a: 20, b: 10 });
  });

  it('does not double a finisher without a total', () => {
    const round = { finisherId: a, totals: { [b]: 9 } };

    expect(finisherDoubled(round)).toBe(false);
    expect(skyjoScores(round)).toEqual({ b: 9 });
  });
});

describe('Skyjo grid', () => {
  const grid = (cards: (number | null)[]) => cards;

  it('moves on to the next empty card, back to the first ones after the last, and stops once the grid is full', () => {
    const cards = grid([1, null, 2, null, ...Array(8).fill(3)]);
    expect(nextEmptyCard(cards, 0)).toBe(1);
    expect(nextEmptyCard(cards, 1)).toBe(3);
    expect(nextEmptyCard(cards, 4)).toBe(1);
    expect(nextEmptyCard(grid(Array(12).fill(3)), 3)).toBeUndefined();
  });
});

describe('Skyjo checks', () => {
  it('needs all 12 cards of a grid, and a total a grid can make', () => {
    expect(gridComplete(Array(12).fill(3))).toBe(true);
    expect(gridComplete([...Array(11).fill(3), null])).toBe(false);
    expect([totalPossible(-24), totalPossible(144), totalPossible(145), totalPossible(-25)]).toEqual([true, true, false, false]);
    expect(totalPossible(12.5)).toBe(false);
  });
});
