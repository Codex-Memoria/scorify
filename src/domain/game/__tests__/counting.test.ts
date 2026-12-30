import { describe, expect, it } from '@jest/globals';
import { firstTarget, maximumSeats, nextTarget, withCounting, withPressWorth } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';

const inWins: Rules = { ...QUICK_RULES, calculator: 'wins', targetScore: 3 };
const inRace: Rules = withCounting({ ...QUICK_RULES, maxRounds: 5, onTarget: 'immediate', floorAtZero: true }, 'perPoint');
const inOrder: Rules = { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false, minPlayers: 2 };

describe('maximumSeats', () => {
  it('holds a point race to six cards on a screen, unless teams share them, and any other game to twenty seats', () => {
    expect([maximumSeats({ calculator: 'perPoint' }), maximumSeats({ calculator: 'perPoint', teamPlay: true }), maximumSeats({})]).toEqual([
      6, 20, 20,
    ]);
  });
});

describe('withCounting', () => {
  it('leaves rules already counted that way untouched', () => {
    expect(withCounting(inWins, 'wins')).toBe(inWins);
    expect(withCounting(inOrder, 'finishOrder')).toBe(inOrder);
  });

  it('keeps the teams in finish order, a team being one seat', () => {
    const rules = withCounting({ ...QUICK_RULES, teamPlay: true, teamCount: 3 }, 'finishOrder');

    expect(rules).toEqual({ ...inOrder, teamPlay: true, teamCount: 3 });
  });

  it.each(['points', 'wins', 'perPoint'] as const)('goes from a finish order to %s as free entry does, negative scores included', (counting) => {
    expect(withCounting(withCounting(QUICK_RULES, 'finishOrder'), counting)).toEqual(withCounting(QUICK_RULES, counting));
  });

  it('keeps the seat range of a finish order that already asks for two or more', () => {
    expect(withCounting({ ...QUICK_RULES, minPlayers: 3, maxPlayers: 6 }, 'finishOrder')).toMatchObject({ minPlayers: 3, maxPlayers: 6 });
  });

  it('keeps the seats a finish order asked for beyond two when going back to points', () => {
    expect(withCounting({ ...inOrder, minPlayers: 4 }, 'points')).toMatchObject({ minPlayers: 4 });
  });
});

describe('what a press is worth in a point race', () => {
  const byTens = withPressWorth(inRace, 10);

  it('moves the target with it, as many presses away', () => {
    expect(byTens).toMatchObject({ scoreStep: 10, targetScore: 100 });
    expect(withPressWorth(byTens, 5)).toMatchObject({ scoreStep: 5, targetScore: 50 });
  });

  it('steps the target one press at a time, from 5 presses to 26', () => {
    expect(nextTarget(byTens, 100, 1)).toBe(110);
    expect([nextTarget(byTens, 50, -1), nextTarget(byTens, 260, 1)]).toEqual([50, 260]);
  });

  it('goes with the point race: no other way of counting keeps it', () => {
    expect((['points', 'wins', 'finishOrder'] as const).map((counting) => withCounting(byTens, counting).scoreStep)).toEqual([1, 1, 1]);
  });
});

describe('firstTarget', () => {
  it('asks for 10 points in a point race', () => {
    expect(firstTarget(inRace)).toBe(10);
  });
});

describe('nextTarget', () => {
  it('steps one win at a time, with no target below one win', () => {
    expect(nextTarget(inWins, 3, 1)).toBe(4);
    expect(nextTarget(inWins, 1, -1)).toBeUndefined();
  });
});
