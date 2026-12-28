import { describe, expect, it } from '@jest/globals';
import { DEFAULT_WIN_TARGET } from '@/domain/game/counting';
import { DEFAULT_ROUND_LIMIT } from '@/domain/game/newGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { rulesEditOf } from '@/utils/rulesEdit';
import { required } from '@/test/required';

/** The rules each control gives back, from `rules` adjusted on a saved game of `defaults`. */
function controlsOf(rules: Rules, defaults: Rules = rules): { edit: ReturnType<typeof rulesEditOf>; changes: Rules[] } {
  const changes: Rules[] = [];
  return { edit: rulesEditOf(rules, defaults, true, (change) => changes.push(change(rules))), changes };
}

describe('rulesEditOf', () => {
  it('says how the adjusted target changes the saved game, and nothing when it is its own', () => {
    const saved = { ...QUICK_RULES, targetScore: 1000 };
    expect(controlsOf({ ...saved, targetScore: 500 }, saved).edit.change).toBe('shorter');
    expect(controlsOf(saved).edit.change).toBeUndefined();
  });

  it('adds the usual target and round limit, and steps them', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, targetScore: 200, maxRounds: 3 });

    edit.stepTarget(1);
    edit.stepRoundLimit(-1);

    expect(changes.map((r) => [r.targetScore, r.maxRounds])).toEqual([
      [250, 3],
      [200, 2],
    ]);
    const added = controlsOf(QUICK_RULES);
    added.edit.addRoundLimit();
    expect(added.changes[0]?.maxRounds).toBe(DEFAULT_ROUND_LIMIT);
  });

  it('sets what reaching the target does, finishing the round being the absence of the choice', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, targetScore: 6000 });

    edit.setTargetEnd('oneMoreRound');
    edit.setTargetEnd('immediate');
    const chosen = controlsOf({ ...QUICK_RULES, targetScore: 6000, onTarget: 'oneMoreRound' });
    chosen.edit.setTargetEnd('finishRound');

    expect(changes.map((r) => r.onTarget)).toEqual(['oneMoreRound', 'immediate']);
    expect(chosen.changes[0]).toEqual({ ...QUICK_RULES, targetScore: 6000 });
  });

  it('floors the totals at 0, the default of letting them go below being the absence of the choice', () => {
    const { edit, changes } = controlsOf(QUICK_RULES);
    edit.setFloorAtZero(true);
    const floored = controlsOf({ ...QUICK_RULES, floorAtZero: true });
    floored.edit.setFloorAtZero(false);

    expect(changes[0]).toEqual({ ...QUICK_RULES, floorAtZero: true });
    expect(floored.changes[0]).toEqual(QUICK_RULES);
  });

  it('applies each change to the rules as they stand, not as they were drawn', () => {
    let rules: Rules = { ...QUICK_RULES, targetScore: 200, maxRounds: 3 };
    const edit = rulesEditOf(rules, rules, true, (change) => {
      rules = change(rules);
    });

    edit.stepTarget(1);
    edit.stepTarget(1);
    edit.stepRoundLimit(1);
    edit.stepRoundLimit(1);

    expect(rules).toMatchObject({ targetScore: 300, maxRounds: 5 });
  });

  it('leaves a game without a target or a round limit as it is when one is stepped', () => {
    const { edit, changes } = controlsOf(QUICK_RULES);

    edit.stepTarget(1);
    edit.stepRoundLimit(1);

    expect(changes).toEqual([QUICK_RULES, QUICK_RULES]);
  });

  it('switches the win condition of a quick game', () => {
    const { edit, changes } = controlsOf(QUICK_RULES);
    edit.setWinCondition('lowest');
    expect(changes[0]?.winCondition).toBe('lowest');
  });

  it('counts a quick game in wins, whose first target is a few wins', () => {
    const { edit, changes } = controlsOf(QUICK_RULES);
    edit.setCounting('wins');
    const inWins = controlsOf(required(changes[0], 'the rules counted in wins'));

    inWins.edit.addTarget();

    expect(inWins.edit.counting).toBe('wins');
    expect(inWins.changes[0]?.targetScore).toBe(DEFAULT_WIN_TARGET);
  });

  it('counts a quick game in finish order, which has no target to add', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, targetScore: 500, maxRounds: 3 });
    edit.setCounting('finishOrder');

    const inOrder = controlsOf(required(changes[0], 'the rules counted in finish order'));

    expect(inOrder.edit.counting).toBe('finishOrder');
    expect(changes[0]).toEqual({ ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false, minPlayers: 2 });
  });

  it('sets one darts variant, keeping the others', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, calculator: 'darts', darts: { exit: 'master', input: 'keypad' } });
    edit.setDarts({ entry: 'double' });
    expect(changes[0]?.darts).toEqual({ exit: 'master', input: 'keypad', entry: 'double' });
  });

  it('sets one baby-foot bar rule, keeping the others', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, calculator: 'babyfoot', babyfoot: { demi: 'pending' } });
    edit.setBabyfoot({ gamelle: true });
    expect(changes[0]?.babyfoot).toEqual({ demi: 'pending', gamelle: true });
  });

  it('sets a darts game’s visit limit and takes it off, keeping the other variants', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, calculator: 'darts', darts: { exit: 'master', visits: 5 } });
    edit.setDartsVisits(10);
    edit.setDartsVisits(undefined);
    expect(changes.map((r) => r.darts)).toEqual([{ exit: 'master', visits: 10 }, { exit: 'master' }]);
  });

  it('gives a game won by the lowest score the target of its own win condition', () => {
    const { edit, changes } = controlsOf({ ...QUICK_RULES, winCondition: 'lowest' }, QUICK_RULES);
    edit.addTarget();
    expect(changes[0]?.targetScore).toBe(100);
  });
});
