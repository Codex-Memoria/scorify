import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

describe('dictionary formats', () => {
  it('write numbers the dictionary’s way, whichever language is shown', () => {
    expect([fr.rules.target(6000), en.rules.target(6000), de.rules.target(6000)]).toEqual(['objectif 6\u00a0000', 'target 6,000', 'Ziel 6.000']);
  });

  it.each(Object.entries({ fr, en, de, es, it: itDict, nl, pl, pt }))('end the import question’s sentence with one dot in %s', (_locale, tr) => {
    const december = tr.format.shortDate(new Date(2026, 11, 25).getTime());

    expect(tr.backup.confirmBody(4, 2, 5, december)).not.toContain('..');
  });
});
