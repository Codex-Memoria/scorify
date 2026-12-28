import { describe, expect, it } from '@jest/globals';
import { scoreGuidance, scoreHint } from '@/features/round-entry/utils/scoreGuidance';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const DICTIONARIES = Object.entries({ fr, en, de, es, it: itDict, pt, nl, pl });

describe('scoreGuidance', () => {
  it('writes whole numbers, negatives and the step, once', () => {
    expect(scoreHint(fr, { allowNegative: true, step: 100 })).toBe('Nombres entiers, négatifs possibles, par 100');
    expect(scoreHint(en, { allowNegative: true, step: 100 })).toBe('Whole numbers, negatives allowed, in steps of 100');
  });

  it('leaves out the negatives when the game does not allow them', () => {
    expect(scoreHint(fr, { allowNegative: false, step: 100 })).toBe('Nombres entiers, par 100');
  });

  it('keeps quiet about a step of 1', () => {
    expect(scoreHint(fr, { allowNegative: true, step: 1 })).toBe('Nombres entiers, négatifs possibles');
  });

  it('gives the step apart from the lead, for the note to set it as a score', () => {
    const { lead, step } = scoreGuidance(fr, { allowNegative: false, step: 100 });

    expect(lead).toBe('Nombres entiers');
    expect(step).toEqual({ prefix: ', par ', amount: '100' });
  });

  it.each(DICTIONARIES)('ends on the step in %s, the comma before it giving a screen reader its pause', (_locale, dict) => {
    const { step } = scoreGuidance(dict, { allowNegative: false, step: 100 });

    expect(step?.prefix.startsWith(', ')).toBe(true);
    expect(scoreHint(dict, { allowNegative: false, step: 100 }).endsWith('100')).toBe(true);
  });
});
