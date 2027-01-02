import { describe, expect, it } from '@jest/globals';
import { GUIDE_TRANSLATIONS } from '@/catalog/guides';
import { CATALOG } from '@/catalog/list';

describe.each(Object.entries(GUIDE_TRANSLATIONS))('guides in %s', (_locale, guides) => {
  it('give every game non-blank texts, with a tie-break and variants exactly when the game has some', () => {
    for (const game of CATALOG) {
      const t = guides[game.id];
      expect([game.id, !!t.name.trim(), !!t.summary.trim(), !!t.scoringHelp.trim()]).toEqual([game.id, true, true, true]);
      expect([game.id, !!t.tieBreak?.trim()]).toEqual([game.id, !!game.tieBreak]);
      expect([game.id, !!t.variants]).toEqual([game.id, !!game.variants]);
    }
  });
});
