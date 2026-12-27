import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const dicts = { fr, en, de, es, it: itDict, nl, pl, pt };

/** The word each language has for a plain round, which no other noun's phrase may say. */
const ROUND_WORD: Readonly<Record<keyof typeof dicts, RegExp>> = {
  fr: /\btours?\b/i,
  en: /\b(?:rounds?|turns?)\b/i,
  de: /\brunden?(?:limit)?\b/i,
  es: /\b(?:rondas?|turnos?)\b/i,
  it: /\bturn[oi]\b/i,
  nl: /\b(?:rondes?|beurt(?:en)?)\b/i,
  pl: /\b(?:rund(?:a|y|ę|zie|ach)?|tur(?:a|y|ę))(?![a-ząćęłńóśźż])/i,
  pt: /\b(?:rondas?|turnos?)\b/i,
};

type Phrase = string | ((...args: readonly unknown[]) => string);

/** Every phrase of a set as a screen would write it, in the singular and in the plural. */
const written = (words: object): string[] =>
  (Object.values(words) as Phrase[]).flatMap((phrase) => (typeof phrase === 'string' ? [phrase] : [phrase(1, 1, '1', '1'), phrase(5, 9, '5', '9')]));

describe.each(Object.keys(dicts) as (keyof typeof dicts)[])('%s round words', (locale) => {
  const { roundWords } = dicts[locale];

  it.each(['mene', 'match'] as const)('never says « round » in the phrases of a %s', (noun) => {
    expect(written(roundWords[noun]).filter((text) => ROUND_WORD[locale].test(text))).toEqual([]);
  });
});

describe('Polish round words', () => {
  it('count in the one, few and many forms', () => {
    const { mene, match } = pl.roundWords;

    expect([mene, match].map((words) => [1, 2, 5].map(words.count))).toEqual([
      ['1 rozgrywka', '2 rozgrywki', '5 rozgrywek'],
      ['1 mecz', '2 mecze', '5 meczów'],
    ]);
  });
});
