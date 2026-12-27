// https://docs.expo.dev/guides/using-eslint/
const { join } = require('path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const oxlint = require('eslint-plugin-oxlint');
const layerRules = require('./eslint.layers');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'coverage/*', '.expo/*', '.claude/*', 'ideas/*'],
  },
  // These files run in Node.
  {
    files: ['eslint.config.js', 'eslint.layers.js'],
    languageOptions: { globals: { __dirname: 'readonly', require: 'readonly', module: 'writable' } },
  },
  // Type-aware rules: promises must be awaited or handled on purpose, and casts must change a type.
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: __dirname } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
    },
  },
  ...layerRules,
  // Views stay short (docs/STYLE.md, « Fonctions »): past 50 lines a function hides a part to extract.
  {
    files: ['src/{app,features,components,ui}/**/*.{ts,tsx}'],
    ignores: ['src/**/__tests__/**'],
    rules: { 'max-lines-per-function': ['error', { max: 50, skipBlankLines: true }] },
  },
  // Oxlint runs first (npm run lint) and much faster; ESLint skips what it already checked and keeps the
  // type-aware, layer and Expo rules Oxlint lacks or cannot scope by path.
  ...oxlint.buildFromOxlintConfigFile(join(__dirname, '.oxlintrc.json')),
]);
