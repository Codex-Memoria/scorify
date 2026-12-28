import { describe, expect, it } from '@jest/globals';
import { readdirSync, statSync } from 'fs';
import { basename, join, relative } from 'path';

const FEATURES = join(__dirname, '../features');

/** What a file must look like in a role folder. */
interface Role {
  readonly rule: string;
  readonly fits: (file: string) => boolean;
}

/** What a file must look like in each role folder of a feature (decision 0009). */
const RULES: Readonly<Record<string, Role>> = {
  screens: { rule: 'a <Name>Screen.tsx', fits: (file) => /^[A-Z]\w*Screen\.tsx$/.test(file) },
  components: { rule: 'a PascalCase .tsx component', fits: (file) => /^[A-Z]\w*\.tsx$/.test(file) },
  hooks: { rule: 'a use<Name> hook', fits: (file) => /^use[A-Z]\w*\.tsx?$/.test(file) },
  utils: { rule: 'a camelCase .ts module that is not a hook', fits: (file) => /^[a-z]\w*\.ts$/.test(file) && !file.startsWith('use') },
};

describe('feature folders', () => {
  it('hold only what their name says', () => {
    const misplaced = filesUnder(FEATURES).flatMap((path) => {
      const role = roleOf(path);
      if (!role) return [`${relative(FEATURES, path)} is in no role folder`];
      const file = basename(path);
      return role.fits(file) ? [] : [`${relative(FEATURES, path)} is not ${role.rule}`];
    });

    expect(misplaced).toEqual([]);
  });
});

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** The role of the folder a file sits in, if it sits directly in one. */
function roleOf(path: string): Role | undefined {
  const folder = basename(join(path, '..'));
  return folder in RULES ? RULES[folder] : undefined;
}
