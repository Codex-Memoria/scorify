/** What Oxlint parses. */
const SCRIPTS = '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';

/** Prettier skips what .prettierignore lists and, with --ignore-unknown, the formats it does not know. */
const PRETTIER = 'prettier --write --ignore-unknown';

/** Without the last flag, Oxlint exits 1 when every staged script sits under its ignorePatterns (.claude/). */
const OXLINT = 'oxlint --max-warnings 0 --no-error-on-unmatched-pattern';

/**
 * Only fast checks on the staged files; the full check (types, tests, ESLint) stays in `npm run check`.
 * The globs do not overlap, and Prettier runs first on scripts, so Oxlint never reads a file as it is rewritten.
 * @type {import('lint-staged').Configuration}
 */
export default {
  [SCRIPTS]: [PRETTIER, OXLINT],
  [`!${SCRIPTS}`]: PRETTIER,
};
