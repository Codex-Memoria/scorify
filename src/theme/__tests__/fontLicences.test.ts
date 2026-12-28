import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { fontNames } from '@/test/fontNames';
import { fontAssets } from '@/theme/fonts';

const FONTS = join(__dirname, '../../../assets/fonts');
/** The names a font goes by: family, unique id, full name, PostScript name, typographic family, compatible name, PostScript prefix. */
const NAMING_IDS = [1, 3, 4, 6, 16, 18, 25];
const COPYRIGHT_ID = 0;
const LICENCE_ID = 13;
/** « with Reserved Font Name "Plex" », in the copyright notice of a font. */
const RESERVED_NAME = /Reserved Font Name:?\s*["'“‘]([^"'”’]+)["'”’]/;

const licenceOf = (font: string): string => readFileSync(join(FONTS, 'licences', `${font.split('_')[0]}.txt`), 'utf8');
const compact = (text: string): string => text.replaceAll(' ', '').toLowerCase();

const fonts = Object.keys(fontAssets).map((font) => [font, fontNames(readFileSync(join(FONTS, 'subset', `${font}.ttf`)))] as const);

describe('bundled fonts', () => {
  it.each(fonts)('%s carries its copyright and its open licence, inside the file and beside it', (font, names) => {
    expect(names.get(COPYRIGHT_ID)).toMatch(/copyright/i);
    expect(names.get(LICENCE_ID)).toContain('SIL Open Font License');
    expect(licenceOf(font)).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });

  // The licence forbids a modified font, which a subset is, to go by a name its authors reserved (decision 0047).
  it.each(fonts)('%s goes by no name its licence reserves', (font, names) => {
    const reserved = [names.get(COPYRIGHT_ID) ?? '', licenceOf(font)].flatMap((notice) => RESERVED_NAME.exec(notice)?.[1] ?? []);
    const ownNames = [font, ...NAMING_IDS.flatMap((id) => names.get(id) ?? [])];

    expect(ownNames.filter((name) => reserved.some((word) => compact(name).includes(compact(word))))).toEqual([]);
  });

  it('leave no licence behind a font that is gone', () => {
    const families = new Set(fonts.map(([font]) => `${font.split('_')[0]}.txt`));

    expect(readdirSync(join(FONTS, 'licences')).filter((file) => !families.has(file))).toEqual([]);
  });
});

describe('the reserved names', () => {
  it.each([
    ['Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"', 'Plex'],
    ["Copyright (c) 2012, Carrois, with Reserved Font Name 'Share'", 'Share'],
    ['Copyright 2018, with Reserved Font Name: "Orbitron"', 'Orbitron'],
  ])('are read in « %s »', (notice, name) => {
    expect(RESERVED_NAME.exec(notice)?.[1]).toBe(name);
  });
});
