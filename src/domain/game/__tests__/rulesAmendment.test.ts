import { describe, expect, it } from '@jest/globals';
import { amendedRules, amendmentIssue, endOnAmendment, rulesOpeningOf, withAmendedRules } from '@/domain/game/rulesAmendment';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { aGame } from '@/test/aGame';

const PLAYED = { a: 55, b: 20, c: 30 };

const rules = (change: Readonly<Partial<Rules>>): Rules => ({ ...QUICK_RULES, ...change });

describe('what of the rules can still change', () => {
  it('is everything before the first round, then when the game ends', () => {
    expect(rulesOpeningOf(aGame())).toEqual({ kind: 'all' });
    expect(rulesOpeningOf(aGame({ rounds: [PLAYED] }))).toEqual({ kind: 'end', target: true, roundLimit: true });
  });

  it('leaves alone a target the rounds played were scored under, and a round limit the calculator has none of', () => {
    const played = (calculator: Rules['calculator'] & string) => rulesOpeningOf(aGame({ rounds: [PLAYED], rules: { calculator } }));

    expect(played('molkky')).toEqual({ kind: 'end', target: false, roundLimit: true });
    expect(played('perPoint')).toEqual({ kind: 'end', target: true, roundLimit: false });
    expect(played('darts')).toEqual({ kind: 'none' });
  });

  it('is nothing once the game is over', () => {
    expect(rulesOpeningOf(finishGame(aGame({ rounds: [PLAYED] }), 'manual', 1))).toEqual({ kind: 'none' });
  });
});

describe('the rules a game takes', () => {
  it('are all those wanted before the first round, without what the new counting never reads', () => {
    const wanted = rules({ calculator: 'perPoint', targetScore: 10, maxRounds: 4, minPlayers: 2 });

    expect(amendedRules(aGame(), wanted)).toEqual(rules({ calculator: 'perPoint', targetScore: 10, minPlayers: 2 }));
  });

  it('are the target and the round limit alone once a round is played', () => {
    const wanted = rules({ winCondition: 'lowest', targetScore: 100, maxRounds: 5 });

    expect(amendedRules(aGame({ rounds: [PLAYED] }), wanted)).toEqual(rules({ targetScore: 100, maxRounds: 5 }));
  });

  it('drop a target and a limit that are taken off', () => {
    const game = aGame({ rounds: [PLAYED], rules: { targetScore: 100, maxRounds: 5 } });

    expect(amendedRules(game, QUICK_RULES)).toEqual(QUICK_RULES);
  });
});

describe('a game that takes new rules', () => {
  it('plays on, its rounds untouched, while nothing ends it', () => {
    const game = aGame({ rounds: [PLAYED], rules: { targetScore: 100 } });

    expect(withAmendedRules(game, rules({ targetScore: 150 }), 9)).toEqual({ ...game, rulesSnapshot: rules({ targetScore: 150 }) });
  });

  it('is over at once when a seat is already at the new target, and says who', () => {
    const game = aGame({ rounds: [PLAYED], rules: { targetScore: 100 } });

    expect(endOnAmendment(game, rules({ targetScore: 50 }))).toMatchObject({ ended: true, reason: 'target', reachedBy: ['a'] });
    expect(withAmendedRules(game, rules({ targetScore: 50 }), 9)).toMatchObject({ status: 'finished', endReason: 'target', endedAt: 9 });
  });

  it('is over at once when it has played as many rounds as the new limit', () => {
    const game = aGame({ rounds: [PLAYED, PLAYED] });

    expect(endOnAmendment(game, rules({ maxRounds: 2 }))).toMatchObject({ ended: true, reason: 'maxRounds' });
    expect(endOnAmendment(game, rules({ maxRounds: 3 }))).toMatchObject({ ended: false });
  });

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
  it('stay what they are, whatever is wanted', () => {
    const over = finishGame(aGame({ rounds: [PLAYED] }), 'manual', 1);

    expect(amendedRules(over, rules({ targetScore: 100 }))).toBe(over.rulesSnapshot);
  });

  it('keep the target of a Mölkky game, whose throws were scored under it, and take its round limit', () => {
    const molkky = aGame({ rounds: [PLAYED], rules: { calculator: 'molkky', targetScore: 50 } });

    expect(amendedRules(molkky, rules({ targetScore: 30, maxRounds: 8 }))).toMatchObject({ targetScore: 50, maxRounds: 8 });
  });
});
