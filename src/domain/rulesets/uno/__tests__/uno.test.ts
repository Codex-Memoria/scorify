import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { handPoints, UNO_FLIP_DECKS, unoScores } from '@/domain/rulesets/uno/uno';

describe('Uno round', () => {
  const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];

  it('ignores points typed for the winner and counts a missing hand as empty', () => {
    expect(unoScores([a, b, c], { winnerId: a, handPoints: { [a]: 15, [b]: 9 } }, 'winnerTakesAll')).toEqual({ a: 9, b: 0, c: 0 });
  });
});

describe('Uno hands', () => {
  it('counts each Uno Flip side with its own values', () => {
    expect(handPoints([7, 'flip'], UNO_FLIP_DECKS.dark)).toBe(27);
    expect(handPoints(['wildDrawColor', 'skipEveryone'], UNO_FLIP_DECKS.dark)).toBe(90);
    expect(handPoints(['wildDrawColor'], UNO_FLIP_DECKS.light)).toBe(0);
  });
});
