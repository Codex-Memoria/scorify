import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import it_ from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

/** The title won over a rival is the one whose sentence names two players. */
const DICTIONARIES = { fr, en, de, es, it: it_, nl, pl, pt };

describe('the title won over a rival', () => {
  it.each(Object.entries(DICTIONARIES))('in %s is named, and its sentence tells both players and the streak', (_locale, tr) => {
    const sentence = tr.titles.texts.nemesis('Ana', 7, 'Bo');

    expect(tr.titles.names.nemesis.trim()).not.toBe('');
    expect(sentence).toContain('Ana');
    expect(sentence).toContain('Bo');
    expect(sentence).toContain('7');
  });

  it('writes the streak as the language writes ranks', () => {
    expect(en.titles.texts.nemesis('Ana', 22, 'Bo')).toContain('22nd');
    expect(fr.titles.texts.nemesis('Ana', 5, 'Bo')).toBe('Ana devance Bo pour la 5e fois de suite.');
  });
});
