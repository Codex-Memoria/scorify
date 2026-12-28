// Jest runs the app's code as the app ships it: through the React Compiler, which babel-preset-expo
// turns on only for a caller that declares it, and jest-expo's caller does not.
const preset = require('jest-expo/jest-preset');

const SOURCE = '\\.[jt]sx?$';
const [babelJest, babelOptions] = preset.transform[SOURCE];

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testTimeout: 15000,
  setupFiles: ['<rootDir>/src/test/setup.ts'],
  resolver: 'react-native-reanimated/jest/resolver',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/__tests__/**',
    '!src/test/**',
    '!src/bench/**',
    '!src/catalog/games/**',
    '!src/catalog/translations/**',
    '!src/i18n/??.ts',
  ],
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 97,
      functions: 98,
      lines: 98,
    },
    './src/ui/': {
      statements: 98,
      branches: 92,
      functions: 98,
      lines: 99,
    },
    './src/domain/': {
      statements: 99,
      branches: 97,
      functions: 99,
      lines: 99,
    },
    './src/lib/': {
      statements: 98,
      branches: 97,
      functions: 98,
      lines: 98,
    },
  },
  transform: { [SOURCE]: [babelJest, { ...babelOptions, caller: { ...babelOptions.caller, supportsReactCompiler: true } }] },
};
