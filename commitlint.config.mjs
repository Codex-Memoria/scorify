/** A scope is lower-case letters, digits and hyphens, as in `fix(round-entry): ...` or `fix(i18n): ...`. */
const SCOPE = /^[a-z0-9-]+$/;

export default {
  extends: ['@commitlint/config-conventional'],
  // No built-in case fits: kebab-case rejects `i18n`, and lower-case lets `a/b` and `a,b` through.
  plugins: [
    {
      rules: {
        'scope-shape': ({ scope }) => [scope === null || SCOPE.test(scope), 'scope may only hold a-z, 0-9 and hyphens'],
      },
    },
  ],
  rules: { 'scope-shape': [2, 'always'] },
};
