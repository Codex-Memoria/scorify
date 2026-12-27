import { describe, expect, it } from '@jest/globals';
import { GUIDE_TRANSLATIONS, guideText } from '@/catalog/guides';
import { CATALOG } from '@/catalog/list';
import { searchCatalog } from '@/catalog/search';
import { required } from '@/test/required';

describe.each(Object.entries(GUIDE_TRANSLATIONS))('guides in %s', (_locale, guides) => {
  it('give every game non-blank texts, with variants exactly when the game has some', () => {
    for (const game of CATALOG) {
      const t = guides[game.id];
      expect([game.id, !!t.name.trim(), !!t.summary.trim(), !!t.scoringHelp.trim()]).toEqual([game.id, true, true, true]);
      expect([game.id, !!t.variants]).toEqual([game.id, !!game.variants]);
    }
  });
});

describe('guideText', () => {
  it('uses the translation, and French or English for those two languages', () => {
    const tarot = required(
      CATALOG.find((g) => g.id === 'tarot'),
      'catalogue game tarot'
    );
    expect(guideText(tarot, 'fr').summary).toBe(tarot.summary.fr);
    expect(guideText(tarot, 'en').summary).toBe(tarot.summary.en);
    expect(guideText(tarot, 'de').summary).toBe(GUIDE_TRANSLATIONS.de.tarot.summary);
  });

  it('finds a game by its local name', () => {
    const name = GUIDE_TRANSLATIONS.de['6-qui-prend'].name;
    expect(searchCatalog(name).map((g) => g.id)).toContain('6-qui-prend');
  });
});
