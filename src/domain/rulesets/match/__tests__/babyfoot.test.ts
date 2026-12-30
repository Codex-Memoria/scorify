import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { BabyfootEvent, BabyfootRules } from '@/domain/rulesets/match/babyfoot';
import { babyfootMatch, COMPETITION_RULES, withEvent } from '@/domain/rulesets/match/babyfoot';

const [a, b] = [toParticipantId('a'), toParticipantId('b')];
const ids = [a, b] as const;

/** One character per event: a goal in lower case, a demi in upper case, a gamelle suffered by a (1) or b (2). */
function events(pattern: string): BabyfootEvent[] {
  return pattern.split('').map((c) => {
    if (c === '1' || c === '2') return { kind: 'gamelle', side: c === '1' ? a : b };
    return { kind: c === c.toLowerCase() ? 'goal' : 'demi', side: toParticipantId(c.toLowerCase()) };
  });
}

const barRules: BabyfootRules = { demi: 'pending', repeatedDemiToOpponent: false, gamelle: false };
const play = (pattern: string, rules: BabyfootRules, target = 10) => babyfootMatch(events(pattern), ids, target, rules);

describe('baby-foot with the competition rules', () => {
  it('ignores a gamelle', () => {
    expect(play('aa1', COMPETITION_RULES).score).toEqual({ a: 2, b: 0 });
  });
});

describe('baby-foot with a side’s demi twice in a row going to the other side', () => {
  const rules: BabyfootRules = { ...barRules, repeatedDemiToOpponent: true };

  it('hands the points in suspense, the second demi’s included, to the other side', () => {
    expect(play('AA', rules)).toEqual({ score: { a: 0, b: 2 }, pending: 0 });
    expect(play('BAA', rules).score).toEqual({ a: 0, b: 3 });
  });
});

describe('baby-foot with a penalized demi', () => {
  const rules: BabyfootRules = { ...barRules, demi: 'penalized' };

  it('gives a point to the other side and takes one from the scorer, who stays at 0 at least', () => {
    expect(play('A', rules)).toEqual({ score: { a: 0, b: 1 }, pending: 0 });
    expect(play('aA', rules).score).toEqual({ a: 0, b: 1 });
    expect(play('aaA', rules).score).toEqual({ a: 1, b: 1 });
  });

  it('can end the match for the other side', () => {
    expect(play('A', rules, 1).winnerId).toBe(b);
  });
});

describe('baby-foot with the gamelle on', () => {
  const rules: BabyfootRules = { ...COMPETITION_RULES, gamelle: true };

  it('takes a point from the side that suffers it, never below 0', () => {
    expect(play('aa1', rules).score).toEqual({ a: 1, b: 0 });
    expect(play('1', rules).score).toEqual({ a: 0, b: 0 });
  });
});

describe('baby-foot events', () => {
  it('throws on a demi rule that needs the other side with more than two sides', () => {
    const three = [a, b, toParticipantId('c')];
    expect(() => babyfootMatch(events('A'), three, 5, { ...barRules, demi: 'penalized' })).toThrow('exactly two sides');
  });
});

describe('an event added to a match', () => {
  it('is left out once a side has won', () => {
    const won = { events: events('aaa'), length: 3 };

    expect(withEvent(won, { kind: 'goal', side: b }, { ids, rules: COMPETITION_RULES })).toBe(won);
  });

  it('is refused for a side that does not play', () => {
    expect(() => babyfootMatch([{ kind: 'goal', side: toParticipantId('z') }], ids, 3, COMPETITION_RULES)).toThrow('Unknown side z');
  });
});
