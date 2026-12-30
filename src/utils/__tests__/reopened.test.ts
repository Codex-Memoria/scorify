import { describe, expect, it } from '@jest/globals';
import { parseReopenedReason, reopenedMessage } from '@/utils/reopened';
import fr from '@/i18n/fr';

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
  it('says the end does not hold when the game has no target to name', () => {
    expect(reopenedMessage(fr, 'target', undefined)).toBe(fr.end.reopenedRule);
  });
});
