import { describe, expect, it } from '@jest/globals';
import {
  canChooseCounting,
  countingOf,
  DEFAULT_WIN_TARGET,
  firstTarget,
  isFinishOrder,
  maximumSeats,
  minimumSeats,
  nextTarget,
  withCounting,
  withPressWorth,
} from '@/domain/game/counting';
import { lineUpIssue } from '@/domain/game/newGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';

const inWins: Rules = { ...QUICK_RULES, calculator: 'wins', targetScore: 3 };
const inRace: Rules = withCounting({ ...QUICK_RULES, maxRounds: 5, onTarget: 'immediate', floorAtZero: true }, 'perPoint');
const inOrder: Rules = { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false, minPlayers: 2 };

describe('countingOf', () => {
  it('counts the wins and finish order calculators their own way and everything else in points', () => {
    expect(countingOf(inWins)).toBe('wins');
    expect(countingOf(inOrder)).toBe('finishOrder');
    expect(countingOf(inRace)).toBe('perPoint');
    expect(countingOf(QUICK_RULES)).toBe('points');
    expect(countingOf({ calculator: 'tarot' })).toBe('points');
  });
});

describe('isFinishOrder', () => {
  it('is true for the finish order calculator only', () => {
    expect([inOrder, inWins, QUICK_RULES, { calculator: 'tarot' as const }].map(isFinishOrder)).toEqual([true, false, false, false]);
  });
});

describe('minimumSeats', () => {
  it('asks a finish order and a point race for two seats and any other game for one', () => {
    expect([minimumSeats(inOrder), minimumSeats(inRace), minimumSeats(inWins), minimumSeats(QUICK_RULES)]).toEqual([2, 2, 1, 1]);
  });
});

describe('maximumSeats', () => {
  it('holds a point race to six cards on a screen, unless teams share them, and any other game to twenty seats', () => {
    expect([maximumSeats({ calculator: 'perPoint' }), maximumSeats({ calculator: 'perPoint', teamPlay: true }), maximumSeats({})]).toEqual([
      6, 20, 20,
    ]);
  });
});

describe('canChooseCounting', () => {
  it('lets free entry, wins and finish order switch, never a game with its own calculator', () => {
    expect(canChooseCounting(QUICK_RULES)).toBe(true);
    expect(canChooseCounting(inWins)).toBe(true);
    expect(canChooseCounting(inOrder)).toBe(true);
    expect(canChooseCounting({ calculator: 'tarot' })).toBe(false);
  });
});

describe('withCounting', () => {
  it('counts in wins with the most wins winning, dropping the points target and keeping the round limit', () => {
    const rules = withCounting({ ...QUICK_RULES, winCondition: 'lowest', targetScore: 500, maxRounds: 3 }, 'wins');

    expect(rules).toEqual({ ...QUICK_RULES, calculator: 'wins', winCondition: 'highest', maxRounds: 3 });
  });

  it('drops what only a points sheet uses when counting in wins', () => {
    const rules = withCounting(
      { ...QUICK_RULES, finalScoring: true, roundTotal: 0, rotatingDealer: true, teamPlay: true, teamCount: 2, floorAtZero: true },
      'wins'
    );

    expect(rules).toEqual({ ...QUICK_RULES, calculator: 'wins' });
  });

  it('goes back to points without the calculator or the wins target', () => {
    expect(withCounting(inWins, 'points')).toEqual(QUICK_RULES);
  });

  it('leaves rules already counted that way untouched', () => {
    expect(withCounting(inWins, 'wins')).toBe(inWins);
    expect(withCounting(inOrder, 'finishOrder')).toBe(inOrder);
  });

  it('counts in finish order with the most points winning, dropping what a single round of places cannot use', () => {
    const rules = withCounting(
      {
        ...QUICK_RULES,
        winCondition: 'lowest',
        targetScore: 500,
        onTarget: 'immediate',
        maxRounds: 3,
        finalScoring: true,
        roundTotal: 0,
        rotatingDealer: true,
        floorAtZero: true,
      },
      'finishOrder'
    );

    expect(rules).toEqual(inOrder);
  });

  it('keeps the teams in finish order, a team being one seat', () => {
    const rules = withCounting({ ...QUICK_RULES, teamPlay: true, teamCount: 3 }, 'finishOrder');

    expect(rules).toEqual({ ...inOrder, teamPlay: true, teamCount: 3 });
  });

  it('drops the teams in wins, from finish order too', () => {
    const rules = withCounting({ ...inOrder, teamPlay: true, teamCount: 3 }, 'wins');

    expect(rules).toEqual({ ...QUICK_RULES, calculator: 'wins' });
  });

  it.each(['points', 'wins', 'finishOrder'] as const)('goes from a point race to %s as free entry does, seats included', (counting) => {
    expect(withCounting(withCounting(QUICK_RULES, 'perPoint'), counting)).toEqual(withCounting(QUICK_RULES, counting));
  });

  it.each(['points', 'wins', 'perPoint'] as const)('goes from a finish order to %s as free entry does, negative scores included', (counting) => {
    expect(withCounting(withCounting(QUICK_RULES, 'finishOrder'), counting)).toEqual(withCounting(QUICK_RULES, counting));
  });

  it('goes from wins to finish order dropping the round limit', () => {
    expect(withCounting({ ...inWins, maxRounds: 4 }, 'finishOrder')).toEqual(inOrder);
  });

  it('asks a finish order for two seats at least, raising the range of a single player', () => {
    expect(withCounting({ ...QUICK_RULES, minPlayers: 1, maxPlayers: 1 }, 'finishOrder')).toMatchObject({ minPlayers: 2, maxPlayers: 2 });
  });

  it('keeps the seat range of a finish order that already asks for two or more', () => {
    expect(withCounting({ ...QUICK_RULES, minPlayers: 3, maxPlayers: 6 }, 'finishOrder')).toMatchObject({ minPlayers: 3, maxPlayers: 6 });
  });

  it('refuses a table of one for a game counted in finish order', () => {
    const rules = withCounting(QUICK_RULES, 'finishOrder');

    expect([lineUpIssue(1, rules), lineUpIssue(2, rules)]).toEqual(['tooFew', undefined]);
  });

  it('goes back from finish order to points with free entry’s usual settings for negative scores and seats', () => {
    expect(withCounting({ ...inOrder, teamPlay: true }, 'points')).toEqual({ ...QUICK_RULES, teamPlay: true });
  });

  it('keeps the seats a finish order asked for beyond two when going back to points', () => {
    expect(withCounting({ ...inOrder, minPlayers: 4 }, 'points')).toMatchObject({ minPlayers: 4 });
  });
});

describe('counting point by point', () => {
  it('counts in points up to a target of 10, two to six seats, the most points winning', () => {
    expect(inRace).toEqual({ ...QUICK_RULES, calculator: 'perPoint', targetScore: 10, minPlayers: 2, maxPlayers: 6 });
  });

  it('drops what a points sheet uses and a one-round game does not: round limit, target end, floor', () => {
    expect(inRace).not.toHaveProperty('maxRounds');
    expect(inRace).not.toHaveProperty('onTarget');
    expect(inRace).not.toHaveProperty('floorAtZero');
  });

  it('goes to point by point from wins and from finish order, with the usual target', () => {
    expect(withCounting(inWins, 'perPoint')).toMatchObject({ calculator: 'perPoint', targetScore: 10 });
    expect(withCounting(inOrder, 'perPoint')).toMatchObject({ calculator: 'perPoint', targetScore: 10, minPlayers: 2, maxPlayers: 6 });
  });

  it('keeps a table of more than two seats asked for, up to six', () => {
    expect(withCounting({ ...QUICK_RULES, minPlayers: 4, maxPlayers: 4 }, 'perPoint')).toMatchObject({ minPlayers: 4, maxPlayers: 4 });
    expect(withCounting({ ...QUICK_RULES, minPlayers: 8, maxPlayers: 9 }, 'perPoint')).toMatchObject({ minPlayers: 6, maxPlayers: 6 });
  });

  it('keeps the teams and their players past six, a team being one card', () => {
    expect(withCounting({ ...QUICK_RULES, teamPlay: true, teamCount: 2, maxPlayers: 10 }, 'perPoint')).toMatchObject({
      teamPlay: true,
      teamCount: 2,
      maxPlayers: 10,
    });
  });

  it('refuses a table of one', () => {
    expect([lineUpIssue(1, inRace), lineUpIssue(2, inRace)]).toEqual(['tooFew', undefined]);
  });

  it('goes back to points with free entry’s usual settings, the target gone and the seats it took away restored', () => {
    expect(withCounting(inRace, 'points')).toEqual(QUICK_RULES);
  });
});

describe('what a press is worth in a point race', () => {
  const byTens = withPressWorth(inRace, 10);

  it('is a point until the game says more, whatever step the game typed its scores by', () => {
    expect(withCounting({ ...QUICK_RULES, scoreStep: 50 }, 'perPoint').scoreStep).toBe(1);
  });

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
  it('asks for a few wins in wins and the usual score in points', () => {
    expect(firstTarget(inWins)).toBe(DEFAULT_WIN_TARGET);
    expect(firstTarget({ winCondition: 'lowest' })).toBe(100);
  });

  it('asks for 10 points in a point race', () => {
    expect(firstTarget(inRace)).toBe(10);
  });
});

describe('nextTarget', () => {
  it('steps a point race one point at a time and stops at 5 and at 26, where it has always a target', () => {
    expect(nextTarget(inRace, 10, 1)).toBe(11);
    expect(nextTarget(inRace, 10, -1)).toBe(9);
    expect(nextTarget(inRace, 5, -1)).toBe(5);
    expect(nextTarget(inRace, 26, 1)).toBe(26);
  });

  it('steps one win at a time, with no target below one win', () => {
    expect(nextTarget(inWins, 3, 1)).toBe(4);
    expect(nextTarget(inWins, 1, -1)).toBeUndefined();
  });

  it('steps a points target as the target stepper does, with no target below its first step', () => {
    expect(nextTarget(QUICK_RULES, 500, 1)).toBe(550);
    expect(nextTarget(QUICK_RULES, 10, -1)).toBeUndefined();
    expect(nextTarget(QUICK_RULES, 7, -1)).toBeUndefined();
  });
});
