import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { TarotDeal } from '@/domain/rulesets/tarot/tarot';
import { clampedPoints, contractGap, contractMade, dealValue, slamOf, slamToConfirm, tarotScores } from '@/domain/rulesets/tarot/tarot';

const [a, b, c, d, e] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c'), toParticipantId('d'), toParticipantId('e')];

const deal = (over: Partial<TarotDeal>): TarotDeal => ({
  takerId: a,
  contract: 'garde',
  oudlers: 2,
  points: 41,
  petitAuBout: 'none',
  handful: 'none',
  slam: 'none',
  ...over,
});

describe('Tarot contract', () => {
  it('refuses a count of oudlers no deal can hold rather than scoring NaN', () => {
    expect(() => contractMade({ oudlers: 4, points: 50 })).toThrow('4 oudlers');
    expect(() => contractGap({ oudlers: -1, points: 50 })).toThrow('-1 oudlers');
  });

  it('gives a half point to the winning side', () => {
    // FFT examples, 2 oudlers: 40.5 counts 40, 1 short; 41.5 counts 42, 1 over.
    expect(contractGap({ oudlers: 2, points: 40.5 })).toBe(-1);
    expect(contractGap({ oudlers: 2, points: 41.5 })).toBe(1);
    expect(dealValue(deal({ contract: 'petite', points: 40.5 }))).toBe(-26);
    expect(dealValue(deal({ contract: 'petite', points: 41.5 }))).toBe(26);
  });
});

describe('Tarot deal value', () => {
  it('gives the petit au bout to the side that took it, whatever the contract', () => {
    expect(dealValue(deal({ petitAuBout: 'attack' }))).toBe(50 + 20);
    expect(dealValue(deal({ petitAuBout: 'defense' }))).toBe(50 - 20);
    expect(dealValue(deal({ points: 30, petitAuBout: 'attack' }))).toBe(-(25 + 11) * 2 + 20);
  });
});

describe('Tarot scores', () => {
  it('shares two thirds and one third with a called partner, with 5 players', () => {
    const scores = tarotScores([a, b, c, d, e], deal({ points: 51, partnerId: c }));
    expect(scores).toEqual({ a: 140, c: 70, b: -70, d: -70, e: -70 });
  });
});

describe('Tarot slam', () => {
  it.each([
    ['garde', 87, 'attack'],
    ['garde', 86.5, undefined],
    ['garde', 91, undefined],
    ['gardeContre', 60, 'attack'],
    ['gardeContre', 59.5, undefined],
    ['petite', 23.5, 'defense'],
    ['garde', 24, undefined],
    ['gardeSans', 31.5, 'defense'],
    ['gardeSans', 32, undefined],
    ['gardeContre', 4.5, 'defense'],
    ['gardeContre', 5, undefined],
    ['gardeContre', 0, undefined],
  ] as const)('counts the dog with the side it goes to: %s at %s leaves %s to confirm', (contract, points, side) => {
    expect(slamToConfirm(contract, points)).toBe(side);
  });

  it('scores an announced slam made or failed, and an unannounced one for either side', () => {
    const slam = (points: number, announced: boolean, allTricks: boolean) => slamOf({ contract: 'garde', points, announced, allTricks });

    expect([slam(91, true, false), slam(80, true, false)]).toEqual(['announcedMade', 'announcedFailed']);
    expect([slam(91, false, false), slam(0, false, false), slam(60, false, true)]).toEqual(['unannouncedMade', 'defenseMade', 'none']);
  });
});

describe('the attack points', () => {
  it('stay within the deal and keep their half point', () => {
    expect([clampedPoints(-3), clampedPoints(95), clampedPoints(40.5)]).toEqual([0, 91, 40.5]);
  });
});
