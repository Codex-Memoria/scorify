import { describe, expect, it } from '@jest/globals';
import { isDeepStrictEqual } from 'util';
import { CATALOG } from '@/catalog/list';
import { applicableRules, RESTRICTED_FIELDS } from '@/domain/game/applicableRules';
import { CALCULATORS } from '@/domain/game/calculators';
import { DEFAULT_RULES } from '@/domain/game/scoring';
import type { Calculator, Rules } from '@/domain/game/types';
import { keysOf } from '@/lib/records';
import { fieldsRead, FIELDS_IN_MATRIX, strayFields } from '@/test/strayFields';

/** Rules that set every field some calculator reads and another does not, so each calculator keeps its own. */
const EVERYTHING: Rules = {
  ...DEFAULT_RULES,
  allowNegative: true,
  targetScore: 100,
  onTarget: 'immediate',
  maxRounds: 4,
  floorAtZero: true,
  belote: { roundToTen: true },
  coinche: { failedBase: 162 },
  hearts: { moon: 'shooter' },
  molkky: { misses: 'reset' },
  darts: { exit: 'master' },
  babyfoot: { demi: 'pending' },
  finalScoring: true,
  sheetLines: [{ id: 'trees' }],
};

const calculators: readonly (Calculator | undefined)[] = [undefined, ...keysOf(CALCULATORS)];

describe('applicableRules', () => {
  it('restricts exactly the fields the matrix of what each calculator reads names, so a new restricted field must be added to both', () => {
    expect([...RESTRICTED_FIELDS].sort()).toEqual([...FIELDS_IN_MATRIX].sort());
  });

  it.each(calculators.map((calculator) => [calculator ?? 'free', calculator] as const))(
    'keeps what %s reads and drops the rest',
    (_name, calculator) => {
      const rules = applicableRules({ ...EVERYTHING, ...(calculator === undefined ? {} : { calculator }) });

      expect(RESTRICTED_FIELDS.filter((field) => rules[field] !== undefined)).toEqual(
        RESTRICTED_FIELDS.filter((field) => fieldsRead(calculator).includes(field))
      );
      expect(strayFields(rules)).toEqual([]);
    }
  );

  it('keeps every other rule as it is', () => {
    const rules: Rules = {
      ...EVERYTHING,
      calculator: 'wins',
      teamPlay: true,
      teamCount: 3,
      rotatingDealer: true,
      finalScoring: true,
      roundTotal: 12,
    };

    expect(applicableRules(rules)).toEqual({
      ...DEFAULT_RULES,
      allowNegative: true,
      targetScore: 100,
      maxRounds: 4,
      calculator: 'wins',
      teamPlay: true,
      teamCount: 3,
      rotatingDealer: true,
      finalScoring: true,
      sheetLines: [{ id: 'trees' }],
      roundTotal: 12,
    });
  });

  it('drops a target end that has no target', () => {
    const rules: Rules = { ...DEFAULT_RULES, onTarget: 'oneMoreRound' };

    expect(applicableRules(rules)).toEqual(DEFAULT_RULES);
  });

  it('keeps the floor of a free game whatever its allowNegative: stored rounds are not checked against it', () => {
    const rules: Rules = { ...DEFAULT_RULES, allowNegative: false, floorAtZero: true };

    expect(applicableRules(rules)).toEqual(rules);
  });

  it('leaves the rules of every catalogue game as they are', () => {
    const changed = CATALOG.filter(({ rules }) => !isDeepStrictEqual(applicableRules(rules), rules)).map(({ id }) => id);

    expect(changed).toEqual([]);
  });
});
