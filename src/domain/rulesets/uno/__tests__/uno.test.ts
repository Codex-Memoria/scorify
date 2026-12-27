import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { handPoints, UNO_DECK, UNO_FLIP_DECKS, unoScores, unoScoringOf } from '@/domain/rulesets/uno/uno';

describe('Uno round', () => {
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];

  it('gives the player who went out every card left in the others’ hands', () => {
    expect(unoScores([a, b, c], { winnerId: a, handPoints: { [b]: 28, [c]: 70 } }, 'winnerTakesAll')).toEqual({ a: 98, b: 0, c: 0 });
  });

  it('scores each player’s own hand in the lowest-wins variant', () => {
    expect(unoScores([a, b, c], { winnerId: a, handPoints: { [b]: 28, [c]: 70 } }, 'ownHand')).toEqual({ a: 0, b: 28, c: 70 });
  });

  it('ignores points typed for the winner and counts a missing hand as empty', () => {
    expect(unoScores([a, b, c], { winnerId: a, handPoints: { [a]: 15, [b]: 9 } }, 'winnerTakesAll')).toEqual({ a: 9, b: 0, c: 0 });
  });

  it('counts a negative hand as empty', () => {
    const round = { winnerId: a, handPoints: { [b]: -5, [c]: 10 } };

    expect(unoScores([a, b, c], round, 'winnerTakesAll')).toEqual({ a: 10, b: 0, c: 0 });
    expect(unoScores([a, b, c], round, 'ownHand')).toEqual({ a: 0, b: 0, c: 10 });
  });
});

describe('Uno decks', () => {
  const numbers = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };

  it.each([
    ['standard', UNO_DECK, { ...numbers, drawTwo: 20, reverse: 20, skip: 20, bonus: 40, wild: 50, wildDrawFour: 50 }],
    ['Flip light', UNO_FLIP_DECKS.light, { ...numbers, drawOne: 10, reverse: 20, skip: 20, flip: 20, wild: 40, wildDrawTwo: 50 }],
    ['Flip dark', UNO_FLIP_DECKS.dark, { ...numbers, drawFive: 20, reverse: 20, skipEveryone: 30, flip: 20, wild: 40, wildDrawColor: 60 }],
  ])('values every card of the %s deck', (_name, deck, expected) => {
    expect(Object.fromEntries(deck.map(({ card, points }) => [card, points]))).toEqual(expected);
  });
});

describe('Uno hands', () => {
  it('adds up the cards left in a hand', () => {
    // A 7 and a +2; a wild; a 3, a 5 and a Skip.
    expect([handPoints([7, 'drawTwo'], UNO_DECK), handPoints(['wild'], UNO_DECK), handPoints([3, 5, 'skip'], UNO_DECK)]).toEqual([27, 50, 28]);
  });

  it('counts each Uno Flip side with its own values', () => {
    expect(handPoints([7, 'flip'], UNO_FLIP_DECKS.dark)).toBe(27);
    expect(handPoints(['wildDrawColor', 'skipEveryone'], UNO_FLIP_DECKS.dark)).toBe(90);
    expect(handPoints(['wildDrawColor'], UNO_FLIP_DECKS.light)).toBe(0);
  });
});

describe('unoScoringOf', () => {
  it('has each player keep their own hand when the lowest total wins, and the winner take all otherwise', () => {
    expect(unoScoringOf(QUICK_RULES)).toBe('winnerTakesAll');
    expect(unoScoringOf({ winCondition: 'lowest' })).toBe('ownHand');
  });
});
