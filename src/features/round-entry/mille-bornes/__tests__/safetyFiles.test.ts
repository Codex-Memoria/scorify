import { describe, expect, it } from '@jest/globals';
import { readdirSync } from 'fs';
import { join } from 'path';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SAFETY_CARDS } from '@/domain/rulesets/mille-bornes/milleBornes';

/** The file stem of each safety, before its layer and its density. */
const FILE_STEMS: Readonly<Record<Safety, string>> = {
  extraTank: 'extra-tank',
  punctureProof: 'puncture-proof',
  drivingAce: 'driving-ace',
  rightOfWay: 'right-of-way',
};

const SAFETIES = join(__dirname, '../../../../../assets/safeties');
const LAYERS = ['tint', 'accent'];
const DENSITIES = ['', '@2x', '@3x'];

describe('safety icon files', () => {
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
});
