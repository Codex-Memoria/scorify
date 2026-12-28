import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import it_ from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

describe('place and score of the detail sheet', () => {
  it('names the score after the place, with no ordinal mark doubled by the dot', () => {
    const lines = [fr, en, de, es, it_, nl, pl, pt].map((dict) => dict.end.detail.placeScore(1, '57'));

    expect(lines).toEqual([
      '1er. Score 57',
      '1st. Score 57',
      '1. Platz. Punkte 57',
      '1.ª posición. Puntos 57',
      '1º posto. Punti 57',
      '1e plaats. Score 57',
      '1. miejsce. Wynik 57',
      '1.º lugar. Pontos 57',
    ]);
  });
});
