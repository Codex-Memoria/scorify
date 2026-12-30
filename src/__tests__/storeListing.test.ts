import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';
import { guideText } from '@/catalog/guides';
import { OFFERED_GAMES } from '@/catalog/list';
import { LANGUAGE_NAMES } from '@/i18n';
import { SIZE } from '@/theme/scale';
import { themeList } from '@/theme/themes';
import { required } from '@/test/required';

const LISTINGS = [
  { folder: 'fr-FR', locale: 'fr' },
  { folder: 'en-US', locale: 'en' },
  { folder: 'de-DE', locale: 'de' },
  { folder: 'es-ES', locale: 'es' },
  { folder: 'it-IT', locale: 'it' },
  { folder: 'pt-PT', locale: 'pt' },
  { folder: 'nl-NL', locale: 'nl' },
  { folder: 'pl-PL', locale: 'pl' },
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

/** The list of games a description names, from the colon to the ellipsis of its first bullet. */
const NAMED_GAMES = /^• .+?\s?: (.+)…$/m;

describe.each(LISTINGS)('the store listing in $folder', ({ folder, locale }) => {
  const description = read(folder, 'full_description.txt');

  it.each(LIMITS)('fits the limit of %s, %i characters', (file, limit) => {
    const { length } = read(folder, file);

    expect(length).toBeGreaterThan(0);
    expect(length).toBeLessThanOrEqual(limit);
  });

  it('quotes the numbers of the app: games, games it works out, themes, languages and points of a touch target', () => {
    const quoted = description.replace(NAMED_GAMES, (bullet, names: string) => bullet.replace(names, '')).match(/\d+/g);

    expect(quoted?.map(Number)).toEqual([OFFERED_GAMES.length, calculated.length, themeList.length, Object.keys(LANGUAGE_NAMES).length, SIZE.touch]);
  });

  it('names as worked out only games the app does work out', () => {
    const [, names] = required(description.match(NAMED_GAMES), 'the list of games');

    expect(calculated.map((game) => guideText(game, locale).name)).toEqual(expect.arrayContaining(required(names, 'the names').split(', ')));
  });
});
