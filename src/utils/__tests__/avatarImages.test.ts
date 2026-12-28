import { describe, expect, it } from '@jest/globals';
import { readdirSync } from 'fs';
import { join } from 'path';
import { AVATARS } from '@/domain/avatars/avatars';

/** The file name of an avatar's picture: its id, in kebab case. */
const fileOf = (id: string): string => id.replace(/[A-Z]/g, (capital) => `-${capital.toLowerCase()}`);

describe('avatar pictures', () => {
  it('has each avatar’s picture in the three densities, and no other file', () => {
    const expected = AVATARS.flatMap(({ id }) => ['', '@2x', '@3x'].map((density) => `${fileOf(id)}${density}.png`));

    expect(readdirSync(join(__dirname, '../../../assets/avatars')).sort()).toEqual(expected.sort());
  });
});
