/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/__tests__/**',
    '!src/test/**',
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
};
