import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SAFETY_CARDS } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SIZE } from '@/theme/scale';
import { required } from '@/test/required';

/** The file stem of each safety, before its layer and its density. */
const FILE_STEMS: Readonly<Record<Safety, string>> = {
  extraTank: 'extra-tank',
  punctureProof: 'puncture-proof',
  drivingAce: 'driving-ace',
  rightOfWay: 'right-of-way',
};

const SAFETIES = join(__dirname, '../../../../../assets/safeties');
const PNG_SIGNATURE = '89504e470d0a1a0a';
const LAYERS = ['tint', 'accent'];
const DENSITIES = ['', '@2x', '@3x'];

/** A PNG's pixel size, read from its IHDR chunk; Jest gives every asset the same stand-in size. */
function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(join(SAFETIES, file));
  if (bytes.subarray(0, 8).toString('hex') !== PNG_SIGNATURE) throw new Error(`${file} is not a PNG`);

  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe('safety icon files', () => {
  it.each(SAFETY_CARDS)('keep both layers of %s at one size, in ×1, ×2 and ×3', (card) => {
    const name = FILE_STEMS[card];

    const base = pngSize(`${name}-tint.png`);

    for (const layer of LAYERS) {
      expect(pngSize(`${name}-${layer}.png`)).toEqual(base);
      expect(pngSize(`${name}-${layer}@2x.png`)).toEqual({ width: base.width * 2, height: base.height * 2 });
      expect(pngSize(`${name}-${layer}@3x.png`)).toEqual({ width: base.width * 3, height: base.height * 3 });
    }
  });

  it.each(SAFETY_CARDS)('draw %s within the icon box of its tile in ×1', (card) => {
    const { width, height } = pngSize(`${FILE_STEMS[card]}-tint.png`);

    expect(width).toBeLessThanOrEqual(SIZE.iconXl);
    expect(height).toBeLessThanOrEqual(SIZE.iconLg);
  });

  it('holds the six files of each safety and nothing else', () => {
    const expected = SAFETY_CARDS.flatMap((card) =>
      LAYERS.flatMap((layer) => DENSITIES.map((density) => `${FILE_STEMS[card]}-${layer}${density}.png`))
    );

    expect(
      readdirSync(SAFETIES)
        .filter((file) => file !== 'README.md')
        .sort()
    ).toEqual(expected.sort());
  });

  it('lists in the README the ×1 size of each safety’s files', () => {
    const readme = readFileSync(join(SAFETIES, 'README.md'), 'utf8');
    const listed = [...readme.matchAll(/^\| `([a-z-]+)`\s+\|[^|]*\|\s*(\d+) × (\d+)\s*\|$/gm)].map((row) => ({
      name: required(row[1], 'file stem'),
      width: Number(row[2]),
      height: Number(row[3]),
    }));

    const files = SAFETY_CARDS.map((card) => ({ name: FILE_STEMS[card], ...pngSize(`${FILE_STEMS[card]}-tint.png`) }));

    expect(listed).toHaveLength(SAFETY_CARDS.length);
    expect(listed.sort((a, b) => a.name.localeCompare(b.name))).toEqual(files.sort((a, b) => a.name.localeCompare(b.name)));
  });

  it('makes pngSize throw on a file that is not a PNG', () => {
    expect(() => pngSize('README.md')).toThrow('README.md is not a PNG');
  });
});
