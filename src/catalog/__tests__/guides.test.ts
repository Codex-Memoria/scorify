import { describe, expect, it } from '@jest/globals';
import { getCatalogGame } from '@/catalog/entries';
import { boxName, GUIDE_TRANSLATIONS, guideText } from '@/catalog/guides';
import { required } from '@/test/required';

const PUNTO = required(getCatalogGame('punto'), 'Punto in the catalogue');
const TAROT = required(getCatalogGame('tarot'), 'Tarot in the catalogue');

describe('boxName', () => {
  const name = { fr: 'Les Aventuriers du Rail', en: 'Ticket to Ride' };

  it('is the French name in French and the English one in every other language', () => {
    expect(boxName(name, 'fr')).toBe('Les Aventuriers du Rail');
    expect(boxName(name, 'en')).toBe('Ticket to Ride');
    expect(boxName(name, 'de')).toBe('Ticket to Ride');
  });
});

describe('guideText', () => {
  it('reads French and English from the game, the other languages from their translations', () => {
    expect(guideText(TAROT, 'fr').summary).toBe(TAROT.summary.fr);
    expect(guideText(TAROT, 'en').variants).toBe(TAROT.variants?.en);
    expect(guideText(TAROT, 'pl')).toBe(GUIDE_TRANSLATIONS.pl.tarot);
  });

  it('has no variants for a game that has none', () => {
    expect(guideText(PUNTO, 'fr')).not.toHaveProperty('variants');
  });
});
