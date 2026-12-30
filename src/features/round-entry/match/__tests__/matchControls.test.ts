import { describe, expect, it } from '@jest/globals';
import { matchControlsOf } from '@/features/round-entry/match/utils/matchControls';
import fr from '@/i18n/fr';

describe('what a match sheet offers', () => {
  it('numbers the match after the rounds played, with nothing to save before the first entry', () => {
    expect(matchControlsOf(fr, { played: 2, entries: 0, isOver: false })).toEqual({
      title: fr.match.title(3),
      isStarted: false,
      canValidate: false,
      validateLabel: fr.match.finishNow,
    });
  });
});
