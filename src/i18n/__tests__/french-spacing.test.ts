import { describe, expect, it } from '@jest/globals';
import { readdirSync } from 'fs';
import { join } from 'path';
import { propertyStringsOf, stringsOf } from '@/test/sourceStrings';

/** A breaking space where French typography wants a no-break one: before : ; ! ? and inside « ». */
const BREAKING = / [?!:;»]|« /;

describe('French texts', () => {
  it('in the dictionary hold a no-break space before : ; ! ? and inside « », never a breaking one', () => {
    expect(stringsOf(join(__dirname, '..', 'fr.ts')).filter((text) => BREAKING.test(text))).toEqual([]);
  });

  it('in the catalogue, shown as they are in the game guides, do too', () => {
    const folders = ['games', 'scoring'].map((name) => join(__dirname, '../../catalog', name));
    const files = folders.flatMap((folder) => readdirSync(folder).map((name) => join(folder, name)));
    const breaking = files.flatMap((file) => propertyStringsOf(file, 'fr').filter((text) => BREAKING.test(text)));
    expect(breaking).toEqual([]);
  });
});
