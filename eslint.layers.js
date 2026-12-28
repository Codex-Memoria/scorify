/**
 * The import rules between the layers of src (decision 0008). They read the import path alone: the `@/` alias is the
 * only way from one folder to another, so a path names its layer even before the file it points to exists.
 */

const SHARED_BY_VIEWS = ['utils', 'services', 'store/selectors', 'ui', 'theme', 'i18n', 'catalog', 'domain', 'lib'];

/** What each layer may import besides itself: a whole layer, or one module of it. */
const ALLOWED = {
  app: ['features', 'components', 'hooks', ...SHARED_BY_VIEWS],
  // The licences page shows the list a script writes.
  features: ['components', 'hooks', ...SHARED_BY_VIEWS, 'assets/licences.json'],
  components: ['hooks', ...SHARED_BY_VIEWS],
  hooks: SHARED_BY_VIEWS,
  utils: ['theme', 'i18n', 'catalog', 'domain', 'lib'],
  services: ['store', 'catalog', 'domain', 'lib'],
  store: ['catalog', 'domain', 'lib'],
  // The logo's geometry is an image of the association, so it stays among the assets, outside the code's licence.
  ui: ['theme', 'i18n', 'lib', 'assets/brand'],
  theme: ['lib'],
  i18n: ['lib'],
  platform: ['services/ports', 'catalog', 'domain', 'lib'],
  catalog: ['domain', 'lib'],
  domain: ['lib'],
  lib: [],
  // The measures time pure work only: no store, service or adapter in what they time.
  bench: ['domain', 'lib'],
};

/** A feature missing from this list may import no feature, itself included. */
const FEATURES = ['home', 'play', 'round-entry', 'new-game', 'players', 'library', 'history', 'settings', 'tour'];

/** They call the services the root layout built, and never build one. */
const VIEWS = ['app', 'features', 'components', 'hooks'];

/** They know neither React, Expo nor the phone, so they run and are tested without them. */
const PACKAGE_FREE = ['services', 'catalog', 'domain', 'lib'];

const DEVICE_MODULES = [
  'expo-constants',
  'expo-document-picker',
  'expo-file-system',
  'expo-haptics',
  'expo-keep-awake',
  'expo-linking',
  'expo-localization',
  'expo-sharing',
  'expo-sqlite',
  'expo-store-review',
  'expo-updates',
  'react-native-view-shot',
];

const DEVICE_MESSAGE = 'Reach the phone through a platform adapter (decision 0008).';
const DEVICE_PATTERN = { regex: `^(?:${DEVICE_MODULES.join('|')})(?:/|$)`, message: DEVICE_MESSAGE };
/** React Native's own answers the ghost of a press, a finger the screen read twice; the wrapper alone imports it. */
const RAW_PRESSABLE = {
  name: 'react-native',
  importNames: ['Pressable'],
  message: 'Import Pressable from @/ui/buttons/Pressable, which ignores ghost presses.',
};
const PRESSABLE_WRAPPER = 'src/ui/buttons/Pressable.tsx';
const DEVICE_PATHS = [{ name: 'react-native', importNames: ['AppState', 'Linking', 'Share', 'Vibration'], message: DEVICE_MESSAGE }];

const PARENT_PATTERN = { regex: '^\\.\\.', message: 'Import another folder through the @/ alias (decision 0006).' };
const PACKAGE_PATTERN = { regex: '^(?![.@]/|\\.\\.)', message: `${PACKAGE_FREE.join(', ')} import no package (decision 0008).` };
const SERVICES_AS_TYPES = {
  regex: '^@/services/',
  allowTypeImports: true,
  message: 'Import services as types only: views take them from useServices, adapters implement their ports (decision 0008).',
};

const TESTS = ['src/**/__tests__/**', 'src/test/**'];

module.exports = [
  // A static import is the only one the rules below read.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: TESTS,
    rules: {
      'no-restricted-syntax': ['error', { selector: 'ImportExpression', message: 'Import statically: the layer rules do not read import().' }],
    },
  },
  // A folder absent from the table falls here, and imports nothing until it is added.
  importRules('src/**', [allowOnly('a folder outside the layer table', [], [])]),
  ...Object.entries(ALLOWED).map(([layer, allowed]) => importRules(`src/${layer}/**`, layerPatterns(layer, layer, allowed))),
  ...FEATURES.map((feature) => importRules(`src/features/${feature}/**`, layerPatterns('features', `features/${feature}`, ALLOWED.features))),
  // The root layout mounts what the composition root built.
  importRules('src/app/_layout.tsx', layerPatterns('app', 'app', [...ALLOWED.app, 'composition', 'store/StoreProvider'])),
  importRules('src/composition.ts', []),
  importRules(PRESSABLE_WRAPPER, layerPatterns('ui', 'ui', ALLOWED.ui), DEVICE_PATHS),
  // A test reaches whatever it checks, scripts and docs included, but the phone only to mock it beside its adapter.
  { files: TESTS, ignores: ['src/platform/**'], rules: restrictedImports([DEVICE_PATTERN], DEVICE_PATHS) },
  { files: ['src/platform/**/__tests__/**'], rules: { '@typescript-eslint/no-restricted-imports': 'off' } },
];

/** The rules of the files under `glob`: `patterns`, and what every layer but the adapters refuses, `paths` included. */
function importRules(glob, patterns, paths = [...DEVICE_PATHS, RAW_PRESSABLE]) {
  const isPlatform = glob.startsWith('src/platform/');

  return {
    files: [glob.endsWith('**') ? `${glob}/*.{ts,tsx}` : glob],
    rules: isPlatform
      ? restrictedImports([PARENT_PATTERN, ...patterns], [])
      : restrictedImports([PARENT_PATTERN, DEVICE_PATTERN, ...patterns], paths),
  };
}

/** What `layer` may not import, when its files own the folder `own`. */
function layerPatterns(layer, own, allowed) {
  return [
    allowOnly(own, allowed, [own]),
    ...(VIEWS.includes(layer) || layer === 'platform' ? [SERVICES_AS_TYPES] : []),
    ...(PACKAGE_FREE.includes(layer) ? [PACKAGE_PATTERN] : []),
  ];
}

/** Refuses to `name` every path of src but `allowed` and `own`, the folders it holds. */
function allowOnly(name, allowed, own) {
  const targets = [...allowed, ...own].map((target) => (isFolder(target) ? `${target}(?:/|$)` : `${target}$`));

  return {
    regex: targets.length > 0 ? `^@/(?!${targets.join('|')})` : '^@/',
    message: `${name} may import ${allowed.join(', ') || 'no layer'} (decision 0008).`,
  };
}

function isFolder(target) {
  return target in ALLOWED || target.startsWith('features/') || target.startsWith('assets/');
}

function restrictedImports(patterns, paths) {
  return { '@typescript-eslint/no-restricted-imports': ['error', { patterns, paths }] };
}
