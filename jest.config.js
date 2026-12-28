/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/__tests__/**', '!src/test/**'],
  coverageThreshold: {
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
