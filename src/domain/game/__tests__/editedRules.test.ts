import { describe, expect, it } from '@jest/globals';
import { CATALOG } from '@/catalog/list';
import { canChooseCounting, countingOf, withCounting } from '@/domain/game/counting';
import { withFloorAtZero, withRoundLimit, withTarget, withTargetEnd } from '@/domain/game/newGame';
import { canFloorTotals, DEFAULT_RULES, QUICK_RULES } from '@/domain/game/scoring';
import { canChooseTargetEnd } from '@/domain/game/targetEnd';
import type { Rules } from '@/domain/game/types';
import { fieldsRead, strayFields } from '@/test/strayFields';

/** A step of editing: a name for the failure message, and the edit where its control shows (undefined elsewhere). */
type Edit = readonly [name: string, apply: (rules: Rules) => Rules | undefined];

/** Rules an edit starts from: a free game setting every rule an edit touches, the two counting calculators, a team game with a dealer, and a game scored at the end. */
const SEEDS: readonly Rules[] = [
  { ...QUICK_RULES, targetScore: 500, onTarget: 'immediate', maxRounds: 5, floorAtZero: true },
  { ...DEFAULT_RULES, calculator: 'wins', targetScore: 3, maxRounds: 5 },
  { ...DEFAULT_RULES, calculator: 'finishOrder', minPlayers: 2 },
  { ...DEFAULT_RULES, teamPlay: true, teamCount: 2, roundTotal: 100, rotatingDealer: true },
  { ...DEFAULT_RULES, finalScoring: true, sheetLines: [{ id: 'extra', name: 'Extra' }] },
];

const EDITS: readonly Edit[] = [
  ['count in points', (rules) => (canChooseCounting(rules) ? withCounting(rules, 'points') : undefined)],
  ['count in wins', (rules) => (canChooseCounting(rules) ? withCounting(rules, 'wins') : undefined)],
  ['count in finish order', (rules) => (canChooseCounting(rules) ? withCounting(rules, 'finishOrder') : undefined)],
  ['set the target', (rules) => (countingOf(rules) === 'finishOrder' ? undefined : withTarget(rules, 300))],
  ['drop the target', (rules) => (countingOf(rules) === 'finishOrder' ? undefined : withTarget(rules, undefined))],
  ['end on the target', (rules) => (canChooseTargetEnd(rules) ? withTargetEnd(rules, 'immediate') : undefined)],
  ['floor the totals', (rules) => (canFloorTotals(rules) ? withFloorAtZero(rules, true) : undefined)],
  ['limit the rounds', (rules) => (fieldsRead(rules.calculator).includes('maxRounds') ? withRoundLimit(rules, 3) : undefined)],
];

/** How many edits follow one another from a seed. */
const DEPTH = 3;

/** The first sequence of edits, from the seeds, that leaves a field no reader looks at, with that field; undefined when none does. */
function firstStray(): string | undefined {
  let reached = SEEDS.map((rules) => ({ rules, path: new Array<string>() }));
  for (let step = 0; step <= DEPTH; step++) {
    for (const { rules, path } of reached) {
      const stray = strayFields(rules);
      if (stray.length > 0) return `${stray.join(', ')} after ${path.join(' then ') || 'no edit'}`;
    }
    reached = reached.flatMap(({ rules, path }) =>
      EDITS.flatMap(([name, apply]) => {
        const next = apply(rules);
        return next === undefined ? [] : [{ rules: next, path: [...path, name] }];
      })
    );
  }
  return undefined;
}

describe('the fields a calculator reads', () => {
  it('hold for every catalogue game', () => {
    const strays = CATALOG.map(({ id, rules }) => [id, strayFields(rules)] as const).filter(([, stray]) => stray.length > 0);

    expect(strays).toEqual([]);
  });

  it('are found in rules that set a field none of them reads', () => {
    const rules: Rules = { ...DEFAULT_RULES, calculator: 'skyjo', onTarget: 'immediate', floorAtZero: true, darts: {} };

    expect(strayFields({ ...rules, targetScore: 100, allowNegative: true }).sort()).toEqual(['darts', 'floorAtZero', 'onTarget']);
  });
});

describe('an edit of the rules', () => {
  it('drops the target end when a points game is counted in wins, where no target end is read', () => {
    const rules: Rules = { ...QUICK_RULES, targetScore: 500, onTarget: 'oneMoreRound' };

    expect(withCounting(rules, 'wins')).not.toHaveProperty('onTarget');
  });

  it('drops the target end with the target', () => {
    const rules: Rules = { ...QUICK_RULES, targetScore: 500, onTarget: 'oneMoreRound' };

    expect(withTarget(rules, undefined)).not.toHaveProperty('onTarget');
  });

  it('leaves only fields a calculator reads, whatever the edits that came before', () => {
    expect(firstStray()).toBeUndefined();
  });
});
