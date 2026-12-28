import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import it_ from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

/** The rating row also shows on an iPhone: its text names no store. */
const DICTIONARIES = { fr, en, de, es, it: it_, nl, pl, pt };

describe('the rating row of the settings', () => {
  it.each(Object.entries(DICTIONARIES))('in %s does not name the Play Store', (_locale, tr) => {
    expect(tr.feedback.rateSub.trim()).not.toBe('');
    expect(tr.feedback.rateSub).not.toMatch(/play/i);
  });
});
