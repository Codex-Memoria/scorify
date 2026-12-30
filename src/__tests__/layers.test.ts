/** @jest-environment node */
import { describe, expect, it } from '@jest/globals';
import { ESLint } from 'eslint';
import eslintConfig from '../../eslint.config';

const LAYER_RULES = new Set(['@typescript-eslint/no-restricted-imports', 'no-restricted-syntax']);

const eslint = new ESLint({
  overrideConfigFile: true,
  // A probe is no file of the TypeScript project: it is parsed without type information, which the layer rules do not read.
  baseConfig: [...eslintConfig, { files: ['**/*.{ts,tsx}'], languageOptions: { parserOptions: { projectService: false } } }],
  ruleFilter: ({ ruleId }) => LAYER_RULES.has(ruleId),
});

/** The messages of the layer rules for `code`, linted as the file at `path`, which need not exist. */
async function refusals(path: string, code: string): Promise<string[]> {
  const results = await eslint.lintText(code, { filePath: path });

  return results.flatMap((result) => result.messages.map((message) => message.message));
}

const importing = (from: string, name = 'x'): string => `import { ${name} } from '${from}';\nexport const used = ${name};\n`;

describe('layer rules', () => {
  it('refuse the system services of React Native outside an adapter', async () => {
    expect(await refusals('src/hooks/probe.ts', importing('react-native', 'AppState'))).toHaveLength(1);
    expect(await refusals('src/hooks/probe.ts', importing('react-native', 'View'))).toEqual([]);
  });
});
