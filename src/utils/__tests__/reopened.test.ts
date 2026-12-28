import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { EndReason, FinishedGame } from '@/domain/game/types';
import { toGameId } from '@/domain/game/ids';
import { parseReopenedReason, reopenedMessage, reopenedReasonOf } from '@/utils/reopened';
import fr from '@/i18n/fr';

function aGame(endReason: EndReason): FinishedGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Skyjo',
    rulesSnapshot: { ...QUICK_RULES, targetScore: 100 },
    participants: [],
    rounds: [],
    status: 'finished',
    startedAt: 0,
    endedAt: 1,
    endReason,
  };
}

describe('reopenedReasonOf', () => {
  it('names the target for a game that ended on it', () => {
    expect(reopenedReasonOf(aGame('target'))).toBe('target');
  });

  it('names a rule for a game that any other rule ended', () => {
    const byRule: readonly EndReason[] = ['maxRounds', 'final', 'lastStanding', 'finishOrder'];

    expect(byRule.map((reason) => reopenedReasonOf(aGame(reason)))).toEqual(['rule', 'rule', 'rule', 'rule']);
  });

  it('names nothing for a game ended by hand, which the player chose to resume', () => {
    expect(reopenedReasonOf(aGame('manual'))).toBeUndefined();
  });
});

describe('parseReopenedReason', () => {
  it('reads the reasons a route carries, and nothing else', () => {
    expect([parseReopenedReason('target'), parseReopenedReason('rule'), parseReopenedReason('manual'), parseReopenedReason(undefined)]).toEqual([
      'target',
      'rule',
      undefined,
      undefined,
    ]);
  });
});

describe('reopenedMessage', () => {
  it('says nobody reaches the target', () => {
    expect(reopenedMessage(fr, 'target', 100)).toBe(fr.end.reopenedTarget(100));
  });

  it('says the end does not hold for another rule', () => {
    expect(reopenedMessage(fr, 'rule', 100)).toBe(fr.end.reopenedRule);
  });

  it('says the end does not hold when the game has no target to name', () => {
    expect(reopenedMessage(fr, 'target', undefined)).toBe(fr.end.reopenedRule);
  });
});
