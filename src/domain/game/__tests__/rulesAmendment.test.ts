import { describe, expect, it } from '@jest/globals';
import { amendedRules, amendmentIssue, withAmendedRules } from '@/domain/game/rulesAmendment';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { aGame } from '@/test/aGame';

const PLAYED = { a: 55, b: 20, c: 30 };

const rules = (change: Readonly<Partial<Rules>>): Rules => ({ ...QUICK_RULES, ...change });

describe('a game that takes new rules', () => {
  it('is refused rules its seats cannot play under, which only a table that has not started can get', () => {
    const alone = aGame({ guests: ['a'] });
    const race = rules({ calculator: 'perPoint', targetScore: 10, minPlayers: 2 });

    expect(amendmentIssue(alone, race)).toBe('tooFew');
    expect(amendmentIssue(aGame({ guests: ['a'], rounds: [{ a: 3 }] }), race)).toBeUndefined();
    expect(() => withAmendedRules(alone, race, 9)).toThrow('do not fit the rules');
  });

  it('is refused any change once its rules are closed', () => {
    const darts = aGame({ rounds: [PLAYED], rules: { calculator: 'darts' } });

    expect(() => withAmendedRules(darts, rules({ calculator: 'darts', targetScore: 301 }), 9)).toThrow('can no longer change');
  });
});

describe('the rules of a game that can no longer change', () => {
  it('keep the target of a Mölkky game, whose throws were scored under it, and take its round limit', () => {
    const molkky = aGame({ rounds: [PLAYED], rules: { calculator: 'molkky', targetScore: 50 } });

    expect(amendedRules(molkky, rules({ targetScore: 30, maxRounds: 8 }))).toMatchObject({ targetScore: 50, maxRounds: 8 });
  });
});
