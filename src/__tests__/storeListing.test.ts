import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { OFFERED_GAMES } from '@/catalog/list';
import { LANGUAGE_NAMES } from '@/i18n';
import { SIZE } from '@/theme/scale';
import { themeList } from '@/theme/themes';
import { required } from '@/test/required';

const LISTINGS = [
  { folder: 'fr-FR', lang: 'fr' },
  { folder: 'en-US', lang: 'en' },
] as const;

/** The longest text each field takes, in characters: Google Play's, or the App Store's for the `ios_` files. */
const LIMITS = [
  ['title.txt', 30],
  ['short_description.txt', 80],
  ['full_description.txt', 4000],
  ['ios_subtitle.txt', 30],
  ['ios_keywords.txt', 100],
] as const;

const read = (folder: string, file: string): string => readFileSync(join(__dirname, '../../docs/store', folder, file), 'utf8').trim();

const calculated = OFFERED_GAMES.filter((game) => game.rules.calculator !== undefined);

describe.each(LISTINGS)('the store listing in $folder', ({ folder, lang }) => {
  const description = read(folder, 'full_description.txt');

  it.each(LIMITS)('fits the limit of %s, %i characters', (file, limit) => {
    const { length } = read(folder, file);

    expect(length).toBeGreaterThan(0);
    expect(length).toBeLessThanOrEqual(limit);
  });

  it.each([
    ['games', OFFERED_GAMES.length, /^• (\d+) (?:jeux|games)/m],
    ['games the app works out', calculated.length, /(\d+) (?:où l’app|of them where the app)/],
    ['themes', themeList.length, /(\d+) (?:thèmes|themes)/],
    ['languages', Object.keys(LANGUAGE_NAMES).length, /(\d+) (?:langues|languages)/],
    ['points of a touch target', SIZE.touch, /(\d+) points/],
  ])('quotes the number of %s the app has', (_what, count, quoted) => {
    expect(description.match(quoted)?.[1]).toBe(String(count));
  });

  it('names as worked out only games the app does work out', () => {
    const [, names] = required(description.match(/(?:pour vous|for you)\s?: (.+)…$/m), 'the list of games');

    expect(calculated.map((game) => game.name[lang])).toEqual(expect.arrayContaining(required(names, 'the names').split(', ')));
  });
});
