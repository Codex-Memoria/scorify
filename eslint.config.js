// https://docs.expo.dev/guides/using-eslint/
const { join } = require('path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const oxlint = require('eslint-plugin-oxlint');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'coverage/*', '.expo/*', '.claude/*', 'ideas/*'],
  },
  // This file runs in Node.
  { files: ['eslint.config.js'], languageOptions: { globals: { __dirname: 'readonly', require: 'readonly', module: 'writable' } } },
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
  // Oxlint runs first (npm run lint) and much faster; ESLint skips what it already checked and keeps the
  // type-aware and Expo rules Oxlint lacks.
  ...oxlint.buildFromOxlintConfigFile(join(__dirname, '.oxlintrc.json')),
]);
