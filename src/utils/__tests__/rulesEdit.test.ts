import { describe, expect, it } from '@jest/globals';
import { DEFAULT_ROUND_LIMIT } from '@/domain/game/newGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { rulesEditOf } from '@/utils/rulesEdit';

/** The rules each control gives back, from `rules` adjusted on a saved game of `defaults`. */
function controlsOf(rules: Rules, defaults: Rules = rules): { edit: ReturnType<typeof rulesEditOf>; changes: Rules[] } {
  const changes: Rules[] = [];
  return { edit: rulesEditOf(rules, defaults, true, (change) => changes.push(change(rules))), changes };
}

describe('rulesEditOf', () => {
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

  it('leaves a game without a target or a round limit as it is when one is stepped', () => {
    const { edit, changes } = controlsOf(QUICK_RULES);

    edit.stepTarget(1);
    edit.stepRoundLimit(1);

    expect(changes).toEqual([QUICK_RULES, QUICK_RULES]);
  });
});
