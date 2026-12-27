import { describe, expect, it } from '@jest/globals';
import { readdirSync } from 'fs';
import { join } from 'path';
import { propertyStringsOf, stringsOf } from '@/test/sourceStrings';

/** The languages that write quotes otherwise than « »: “…” in English, „…” in Dutch, Polish and German. */
const WITHOUT_GUILLEMETS = ['en', 'de', 'nl', 'pl'];
const GAMES = join(__dirname, '../../catalog/games');
const GUILLEMET = /[«»]/;

/** Every text of `locale`: its dictionary, its guide translations (English has no file), and the catalogue's own text. */
function textsOf(locale: string): string[] {
  const translations = join(__dirname, '../../catalog/translations', `${locale}.ts`);
  return [
    ...stringsOf(join(__dirname, '..', `${locale}.ts`)),
    ...(locale === 'en' ? [] : stringsOf(translations)),
    ...readdirSync(GAMES).flatMap((name) => propertyStringsOf(join(GAMES, name), locale)),
  ];
}

describe('quotation marks', () => {
  it.each(WITHOUT_GUILLEMETS)('in %s are never French guillemets', (locale) => {
    expect(textsOf(locale).filter((text) => GUILLEMET.test(text))).toEqual([]);
  });
});
