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
  it.each([
    ['a view reads a hook', 'src/features/play/probe.ts', '@/hooks/useNowMs'],
    ['a feature reads its own folders', 'src/features/play/hooks/probe.ts', '@/features/play/utils/labels'],
    ['a view reads the entry of a layer', 'src/features/play/probe.ts', '@/i18n'],
    ['a view reads the store selectors', 'src/features/play/probe.ts', '@/store/selectors'],
    ['a service writes to the store', 'src/services/probe.ts', '@/store/store'],
    ['the domain reads its own folder', 'src/domain/game/probe.ts', './seats'],
    ['the domain reads lib', 'src/domain/game/probe.ts', '@/lib/list'],
    ['a measure reads the domain', 'src/bench/probe.bench.ts', '@/domain/game/scoring'],
    ['an adapter imports a phone module', 'src/platform/probe.ts', 'expo-sqlite'],
    ['the root layout mounts the composition root', 'src/app/_layout.tsx', '@/composition'],
    ['the composition root builds an adapter', 'src/composition.ts', '@/platform/database'],
    ['a test reaches a script', 'src/__tests__/probe.test.ts', '../../scripts/privacyPage'],
    ['the test of an adapter mocks its phone module', 'src/platform/__tests__/probe.test.ts', 'expo-sqlite'],
  ])('accept that %s', async (_, path, from) => {
    expect(await refusals(path, importing(from))).toEqual([]);
  });

  it.each([
    ['lib reads the domain', 'src/lib/probe.ts', '@/domain/game/scoring'],
    ['the domain reads a service', 'src/domain/probe.ts', '@/services/ports'],
    ['ui reads the domain', 'src/ui/probe.tsx', '@/domain/game/scoring'],
    ['a hook reads a feature', 'src/hooks/probe.ts', '@/features/play/screens/GameScreen'],
    ['a feature reads another feature', 'src/features/play/probe.ts', '@/features/home/hooks/useHomeScreen'],
    ['a view reaches an adapter', 'src/components/probe.tsx', '@/platform/haptics'],
    ['ui reads the entry of a layer', 'src/ui/probe.tsx', '@/domain'],
    ['a view reads the store past its selectors', 'src/features/play/probe.ts', '@/store/store'],
    ['a module takes the name of the selectors', 'src/hooks/probe.ts', '@/store/selectorsCache'],
    ['a view reads the composition root', 'src/hooks/probe.ts', '@/composition'],
    ['a route other than the root layout reads the composition root', 'src/app/index.tsx', '@/composition'],
    ['a measure reads the store', 'src/bench/probe.bench.ts', '@/store/store'],
    ['a service mounts a view', 'src/services/probe.ts', '@/components/Verdict'],
    ['app code reads a test helper', 'src/hooks/probe.ts', '@/test/required'],
    ['a file at the root of src reads a layer', 'src/probe.ts', '@/lib/list'],
    ['a folder outside the table reads a layer', 'src/shared/probe.ts', '@/lib/list'],
    ['a path climbs out of its folder', 'src/hooks/probe.ts', '../lib/list'],
    ['an adapter climbs out of its folder', 'src/platform/probe.ts', '../lib/list'],
    ['a hook imports a phone module', 'src/hooks/probe.ts', 'expo-keep-awake'],
    ['a test imports a phone module', 'src/hooks/__tests__/probe.test.ts', 'expo-file-system/legacy'],
    ['a service imports a package', 'src/services/probe.ts', 'react'],
  ])('refuse that %s', async (_, path, from) => {
    expect(await refusals(path, importing(from))).toHaveLength(1);
  });

  it('refuse the system services of React Native outside an adapter', async () => {
    expect(await refusals('src/hooks/probe.ts', importing('react-native', 'AppState'))).toHaveLength(1);
    expect(await refusals('src/hooks/probe.ts', importing('react-native', 'View'))).toEqual([]);
  });

  it('refuse the raw Pressable of React Native outside its wrapper', async () => {
    expect(await refusals('src/ui/layout/probe.tsx', importing('react-native', 'Pressable'))).toHaveLength(1);
    expect(await refusals('src/ui/buttons/Pressable.tsx', importing('react-native', 'Pressable'))).toEqual([]);
  });

  it.each(['src/hooks/probe.ts', 'src/platform/probe.ts'])('let %s import the ports as types only', async (path) => {
    expect(await refusals(path, "import type { Clock } from '@/services/ports';\nexport type Used = Clock;\n")).toEqual([]);
    expect(await refusals(path, importing('@/services/ports'))).toHaveLength(1);
  });

  it.each([
    ['a re-export', "export { x } from '@/platform/haptics';\n"],
    ['a dynamic import', "export const load = () => import('@/platform/haptics');\n"],
  ])('refuse %s that crosses a layer', async (_, code) => {
    expect(await refusals('src/hooks/probe.ts', code)).toHaveLength(1);
  });
});
