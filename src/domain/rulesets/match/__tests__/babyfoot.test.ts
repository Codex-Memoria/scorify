import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { BabyfootEvent, BabyfootRules } from '@/domain/rulesets/match/babyfoot';
import { babyfootMatch, babyfootRulesOf, COMPETITION_RULES, withEvent, withoutLastEvent } from '@/domain/rulesets/match/babyfoot';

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
  it('counts every goal and demi as one point', () => {
    expect(play('abAB', COMPETITION_RULES).score).toEqual({ a: 2, b: 2 });
  });

  it('names the first side at the target and reads nothing after it', () => {
    expect(play('aaab', COMPETITION_RULES, 3)).toEqual({ score: { a: 3, b: 0 }, pending: 0, winnerId: a });
  });

  it('ignores a gamelle', () => {
    expect(play('aa1', COMPETITION_RULES).score).toEqual({ a: 2, b: 0 });
  });
});

describe('baby-foot with a demi in suspense', () => {
  it('scores nothing for a demi and holds its point', () => {
    expect(play('A', barRules)).toEqual({ score: { a: 0, b: 0 }, pending: 1 });
  });

  it('gives the next goal two points, whichever side scores it', () => {
    expect(play('Ab', barRules)).toEqual({ score: { a: 0, b: 2 }, pending: 0 });
    expect(play('Aa', barRules)).toEqual({ score: { a: 2, b: 0 }, pending: 0 });
  });

  it('adds a point for each demi in a row', () => {
    expect(play('ABb', barRules).score).toEqual({ a: 0, b: 3 });
    expect(play('AABa', barRules).score).toEqual({ a: 4, b: 0 });
  });

  it('starts again from one point once a goal has taken the suspense', () => {
    expect(play('AbA', barRules)).toEqual({ score: { a: 0, b: 2 }, pending: 1 });
  });

  it('never makes a side win on points still in suspense', () => {
    expect(play('aaAA', barRules, 3)).toEqual({ score: { a: 2, b: 0 }, pending: 2 });
    expect(play('aaAAa', barRules, 3).winnerId).toBe(a);
  });

  it('lets a goal take the suspense with it, then counts one point again', () => {
    expect(play('Bab', barRules).score).toEqual({ a: 2, b: 1 });
  });
});

describe('baby-foot with a side’s demi twice in a row going to the other side', () => {
  const rules: BabyfootRules = { ...barRules, repeatedDemiToOpponent: true };

  it('hands the points in suspense, the second demi’s included, to the other side', () => {
    expect(play('AA', rules)).toEqual({ score: { a: 0, b: 2 }, pending: 0 });
    expect(play('BAA', rules).score).toEqual({ a: 0, b: 3 });
  });

  it('leaves demis of different sides, or split by a goal, in suspense', () => {
    expect(play('AB', rules)).toEqual({ score: { a: 0, b: 0 }, pending: 2 });
    expect(play('AbA', rules).pending).toBe(1);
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

  it('leaves the points in suspense alone', () => {
    expect(play('A2', { ...rules, demi: 'pending' })).toEqual({ score: { a: 0, b: 0 }, pending: 1 });
  });
});

describe('baby-foot rules of a game', () => {
  it('are the federation’s when the game sets no variant', () => {
    expect(babyfootRulesOf(undefined)).toEqual(COMPETITION_RULES);
    expect(babyfootRulesOf({})).toEqual(COMPETITION_RULES);
  });

  it('take each variant the game sets and keep the federation’s for the others', () => {
    expect(babyfootRulesOf({ demi: 'pending', gamelle: true })).toEqual({ demi: 'pending', repeatedDemiToOpponent: false, gamelle: true });
    expect(babyfootRulesOf({ repeatedDemi: true }).repeatedDemiToOpponent).toBe(true);
  });
});

describe('baby-foot events', () => {
  it('throws on a side that is not in the match', () => {
    expect(() => babyfootMatch([{ kind: 'goal', side: toParticipantId('z') }], ids, 5, COMPETITION_RULES)).toThrow('Unknown side z');
  });

  it('throws on a demi rule that needs the other side with more than two sides', () => {
    const three = [a, b, toParticipantId('c')];
    expect(() => babyfootMatch(events('A'), three, 5, { ...barRules, demi: 'penalized' })).toThrow('exactly two sides');
  });

  it('takes back the last event of the match, whatever its kind and its side', () => {
    expect(withoutLastEvent(events('aAb'))).toEqual(events('aA'));
    expect(withoutLastEvent(events('a1'))).toEqual(events('a'));
    expect(withoutLastEvent([])).toEqual([]);
  });
});

describe('an event added to a match', () => {
  const played = { events: events('ab'), length: 3 };

  it('follows the others', () => {
    expect(withEvent(played, { kind: 'goal', side: a }, { ids, rules: COMPETITION_RULES }).events).toEqual(events('aba'));
  });

  it('is left out once a side has won', () => {
    const won = { events: events('aaa'), length: 3 };

    expect(withEvent(won, { kind: 'goal', side: b }, { ids, rules: COMPETITION_RULES })).toBe(won);
  });

  it('is refused for a side that does not play', () => {
    expect(() => babyfootMatch([{ kind: 'goal', side: toParticipantId('z') }], ids, 3, COMPETITION_RULES)).toThrow('Unknown side z');
  });
});
