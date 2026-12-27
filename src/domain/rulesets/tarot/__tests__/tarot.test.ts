import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { TarotDeal } from '@/domain/rulesets/tarot/tarot';
import {
  clampedPoints,
  contractGap,
  contractMade,
  dealValue,
  HANDFUL_TRUMPS,
  POINTS_PRESET,
  pointsNeeded,
  slamOf,
  slamSide,
  slamToConfirm,
  tarotScores,
} from '@/domain/rulesets/tarot/tarot';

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
const sum = (scores: Record<string, number>) => Object.values(scores).reduce((a, b) => a + b, 0);

describe('Tarot contract', () => {
  it('needs 56, 51, 41 or 36 points with 0 to 3 oudlers', () => {
    expect(contractMade({ oudlers: 0, points: 56 })).toBe(true);
    expect(contractMade({ oudlers: 0, points: 55 })).toBe(false);
    expect(contractMade({ oudlers: 1, points: 51 })).toBe(true);
    expect(contractMade({ oudlers: 3, points: 36 })).toBe(true);
    expect([0, 1, 2, 3].map(pointsNeeded)).toEqual([56, 51, 41, 36]);
  });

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
  it('is (25 + gap) × multiplier', () => {
    // Garde, 2 oudlers, 51 points: 10 over, (25 + 10) × 2 = 70.
    expect(dealValue(deal({ points: 51 }))).toBe(70);
    // Petite, 1 oudler, 45 points: 6 short, lost, −(25 + 6) × 1 = −31.
    expect(dealValue(deal({ contract: 'petite', oudlers: 1, points: 45 }))).toBe(-31);
    // Garde contre made exactly: 25 × 6 = 150.
    expect(dealValue(deal({ contract: 'gardeContre' }))).toBe(150);
    // Garde sans made exactly: 25 × 4 = 100.
    expect(dealValue(deal({ contract: 'gardeSans' }))).toBe(100);
  });

  it('gives the petit au bout to the side that took it, whatever the contract', () => {
    expect(dealValue(deal({ petitAuBout: 'attack' }))).toBe(50 + 20);
    expect(dealValue(deal({ petitAuBout: 'defense' }))).toBe(50 - 20);
    expect(dealValue(deal({ points: 30, petitAuBout: 'attack' }))).toBe(-(25 + 11) * 2 + 20);
  });

  it('gives the handful to the side that wins the contract', () => {
    expect(dealValue(deal({ handful: 'simple' }))).toBe(50 + 20);
    expect(dealValue(deal({ handful: 'double' }))).toBe(50 + 30);
    expect(dealValue(deal({ points: 30, handful: 'triple' }))).toBe(-(25 + 11) * 2 - 40);
  });

  it('adds the slam', () => {
    expect(dealValue(deal({ points: 91, slam: 'announcedMade' }))).toBe((25 + 50) * 2 + 400);
    expect(dealValue(deal({ points: 91, slam: 'unannouncedMade' }))).toBe((25 + 50) * 2 + 200);
    expect(dealValue(deal({ points: 80, slam: 'announcedFailed' }))).toBe((25 + 39) * 2 - 200);
  });

  it('gives each defender 200 more when the defence takes every trick', () => {
    expect(dealValue(deal({ points: 0, slam: 'defenseMade' }))).toBe(-(25 + 41) * 2 - 200);
  });

  it('matches the FFT worked example: garde, 49 points with 2 oudlers, handful and petit au bout', () => {
    const value = dealValue(deal({ points: 49, handful: 'simple', petitAuBout: 'attack' }));
    expect(value).toBe(106);
    expect(tarotScores([a, b, c, d], deal({ points: 49, handful: 'simple', petitAuBout: 'attack' }))[a]).toBe(318);
  });
});

describe('Tarot scores', () => {
  it('makes each defender pay the taker, with 3 and 4 players', () => {
    expect(tarotScores([a, b, c], deal({ points: 51 }))).toEqual({ a: 140, b: -70, c: -70 });
    expect(tarotScores([a, b, c, d], deal({ points: 51 }))).toEqual({ a: 210, b: -70, c: -70, d: -70 });
  });

  it('shares two thirds and one third with a called partner, with 5 players', () => {
    const scores = tarotScores([a, b, c, d, e], deal({ points: 51, partnerId: c }));
    expect(scores).toEqual({ a: 140, c: 70, b: -70, d: -70, e: -70 });
  });

  it('lets a taker who called themselves play alone against four', () => {
    expect(tarotScores([a, b, c, d, e], deal({ points: 51, partnerId: a }))).toEqual({ a: 280, b: -70, c: -70, d: -70, e: -70 });
  });

  it('always adds up to zero', () => {
    for (const players of [
      [a, b, c],
      [a, b, c, d],
      [a, b, c, d, e],
    ]) {
      for (const dealt of [deal({ points: 20, handful: 'double', petitAuBout: 'defense' }), deal({ contract: 'gardeSans', points: 66 })]) {
        expect(sum(tarotScores(players, { ...dealt, ...(players.length === 5 ? { partnerId: d } : {}) }))).toBe(0);
      }
    }
  });
});

describe('Tarot handful', () => {
  // FFT: a simple, double and triple handful need these trumps, by number of players.
  it.each([
    [3, [13, 15, 18]],
    [4, [10, 13, 15]],
    [5, [8, 10, 13]],
  ])('asks for the trumps of a simple, double and triple handful with %i players', (players, trumps) => {
    expect(HANDFUL_TRUMPS[players]).toEqual(trumps);
  });
});

describe('Tarot slam', () => {
  it('reads a slam from 91 or 0, and asks to confirm one just under them', () => {
    expect(slamSide({ contract: 'garde', points: 91, allTricks: false })).toBe('attack');
    expect(slamSide({ contract: 'garde', points: 0, allTricks: false })).toBe('defense');
    expect(slamSide({ contract: 'garde', points: 87, allTricks: false })).toBeUndefined();
    expect(slamSide({ contract: 'garde', points: 87, allTricks: true })).toBe('attack');
    expect(slamSide({ contract: 'garde', points: 4, allTricks: true })).toBe('defense');
  });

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

  it('is made in garde contre without the points of the dog, which goes to the defence', () => {
    expect(slamOf({ contract: 'gardeContre', points: 85, announced: true, allTricks: true })).toBe('announcedMade');
  });
});

describe('the attack points', () => {
  it('start where a taker with one oudler stands', () => {
    expect(POINTS_PRESET).toBe(pointsNeeded(1));
  });

  it('stay within the deal and keep their half point', () => {
    expect([clampedPoints(-3), clampedPoints(95), clampedPoints(40.5)]).toEqual([0, 91, 40.5]);
  });
});
