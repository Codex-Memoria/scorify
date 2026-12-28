import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { dependencies } from '../../../../package.json';
import licences from '@/assets/licences.json';

const FONT_LICENCES = join(__dirname, '../../../../assets/fonts/licences');

const names = licences.flatMap((licence) => licence.names);

// When one of these fails, run: npm run licences
describe('the licences the app shows', () => {
  it('cover every dependency of the app', () => {
    expect(Object.keys(dependencies).filter((name) => !names.includes(name))).toEqual([]);
  });

  it('cover every font the app embeds, with its copyright line', () => {
    const missing = readdirSync(FONT_LICENCES).filter((file) => {
      const [copyright = ''] = readFileSync(join(FONT_LICENCES, file), 'utf8').split('\n');

      return !licences.some((licence) => licence.names.includes(file.replace('.txt', '')) && licence.text.includes(copyright.trim()));
    });

    expect(missing).toEqual([]);
  });

  it('write each text once', () => {
    expect(new Set(licences.map((licence) => licence.text)).size).toBe(licences.length);
  });
});
