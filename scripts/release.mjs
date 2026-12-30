import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

/**
 * Deduces the version to release from the commits since the last one (decision 0050), in the folder it runs from.
 *   node scripts/release.mjs bump       writes it in app.json, package.json and package-lock.json
 *   node scripts/release.mjs check      fails unless they hold it
 *   node scripts/release.mjs candidate  prints the tag of the next release candidate, after the same check
 *   node scripts/release.mjs final      prints the tag of the release, after the same check
 */

const FINAL_TAG = /^v(\d+)\.(\d+)\.(\d+)$/;
/** The app's version, the first field so named in app.json. */
const APP_VERSION = /("version": ")([^"]+)(")/;
const BREAKING = /^\w+(\([^)]*\))?!:|^BREAKING[ -]CHANGE: /m;
const FEATURE = /^feat(\([^)]*\))?: /;

/**
 * @param {...string} args - the arguments of git
 * @returns {string[]} the lines it prints
 */
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);

/**
 * The last version released, candidates left out.
 * @param {readonly string[]} tags - every tag of the repository
 * @returns {number[] | undefined} its three numbers, or undefined before the first release
 */
function lastReleased(tags) {
  const versions = tags.flatMap((tag) => {
    const match = FINAL_TAG.exec(tag);
    return match ? [match.slice(1).map(Number)] : [];
  });

  return versions.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).at(-1);
}

/**
 * The version that follows another: major for a breaking change, minor for a feature, patch for anything else.
 * @param {readonly number[]} released - the three numbers of the version before
 * @param {readonly string[]} messages - the commits since, each with its body
 * @returns {string} the version
 */
function versionAfter([major, minor, patch], messages) {
  if (messages.some((message) => BREAKING.test(message))) return `${major + 1}.0.0`;
  if (messages.some((message) => FEATURE.test(message))) return `${major}.${minor + 1}.0`;

  return `${major}.${minor}.${patch + 1}`;
}

/**
 * The version the code must carry; the first release keeps the one written in app.json.
 * @param {readonly string[]} tags - every tag of the repository
 * @param {string} current - the version in app.json
 * @returns {string} the version
 * @throws {Error} when no commit came since the last release
 */
function versionToRelease(tags, current) {
  const released = lastReleased(tags);
  if (!released) return current;
  const range = `v${released.join('.')}..HEAD`;
  // A merge commit only repeats what its branch holds.
  const messages = execFileSync('git', ['log', '--no-merges', '--format=%B%x00', range], { encoding: 'utf8' })
    .split('\0')
    .map((message) => message.trim())
    .filter(Boolean);
  if (messages.length === 0) throw new Error(`Nothing to release: no commit in ${range}`);

  return versionAfter(released, messages);
}

/**
 * @param {string} version - the version in beta
 * @param {readonly string[]} tags - every tag of the repository
 * @returns {string} the tag of its next candidate
 * @throws {Error} when the commit already is a candidate, as in a workflow run again
 */
function candidateTag(version, tags) {
  const prefix = `v${version}-rc`;
  const existing = git('tag', '--points-at', 'HEAD').find((tag) => tag.startsWith(prefix));
  if (existing) throw new Error(`This commit already is ${existing}`);
  const numbers = tags.filter((tag) => tag.startsWith(prefix)).map((tag) => Number(tag.slice(prefix.length)));

  return `${prefix}${Math.max(0, ...numbers) + 1}`;
}

const appJson = readFileSync('app.json', 'utf8');
const appVersion = JSON.parse(appJson).expo.version;
const packageVersion = JSON.parse(readFileSync('package.json', 'utf8')).version;
const tags = git('tag', '--list');
const version = versionToRelease(tags, appVersion);

/** @throws {Error} when the code carries another version than the one its commits call for */
function check() {
  if (appVersion === version && packageVersion === version) return;
  throw new Error(`The commits call for ${version}, app.json holds ${appVersion} and package.json ${packageVersion}. Run: npm run release:version`);
}

const command = process.argv[2];
switch (command) {
  case 'bump':
    writeFileSync('app.json', appJson.replace(APP_VERSION, `$1${version}$3`));
    execFileSync('npm', ['version', version, '--no-git-tag-version', '--allow-same-version'], { stdio: 'ignore' });
    console.log(version);
    break;
  case 'check':
    check();
    console.log(version);
    break;
  case 'candidate':
    check();
    console.log(candidateTag(version, tags));
    break;
  case 'final':
    check();
    console.log(`v${version}`);
    break;
  default:
    throw new Error(`Unknown command: ${command ?? 'none'}. Use bump, check, candidate or final.`);
}
