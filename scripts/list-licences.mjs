import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Lists what the app embeds with its licence, into assets/licences.json, which the licences page shows:
 * the packages of the JavaScript bundles, the app's own dependencies, whose native code no bundle names, and the fonts.
 * Run it after adding, removing or updating a dependency or a font: npm run licences
 */

/** @typedef {{ name: string, version: string, license?: string, repository?: string | { url: string } }} Manifest */
/** @typedef {{ name: string, dir: string, manifest: Manifest, text: string }} EmbeddedPackage */
/** @typedef {{ names: string[], text: string }} Licence */

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'assets/licences.json');
const FONT_LICENCES = join(ROOT, 'assets/fonts/licences');
const NODE_MODULES = 'node_modules/';
const LICENCE_FILE = /^(?:licen[cs]e|copying|notice)/i;
/** Where a font's copyright lines end and the terms it shares with others begin. */
const FONT_TERMS = 'This Font Software is licensed';
/** A line this long was wrapped at a column, and goes on in the next one. */
const WRAPPED_FROM = 50;

/**
 * The folders of the packages the bundles of both platforms hold, from their source maps.
 * @returns {string[]} their paths from the repository's root
 */
function bundledPackageDirs() {
  const out = mkdtempSync(join(tmpdir(), 'scorify-licences-'));
  try {
    const args = ['expo', 'export', '--platform', 'android', '--platform', 'ios', '--source-maps', '--output-dir', out];
    execFileSync('npx', args, { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    const maps = readdirSync(out, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.map'));
    if (maps.length < 2) throw new Error(`Expected a source map for each platform, found ${maps.length}`);

    return maps.flatMap((path) => JSON.parse(readFileSync(join(out, path), 'utf8')).sources.flatMap(packageDirOf));
  } finally {
    rmSync(out, { recursive: true });
  }
}

/**
 * The folder of the package a bundled source belongs to.
 * @param {string} source - its path in the source map
 * @returns {string[]} one path, or none for the app's own code
 */
function packageDirOf(source) {
  const at = source.lastIndexOf(NODE_MODULES);
  if (at < 0) return [];
  const nameAt = at + NODE_MODULES.length;
  const [first = '', second = ''] = source.slice(nameAt).split('/');

  return [source.slice(0, nameAt).replace(/^\/+/, '') + (first.startsWith('@') ? `${first}/${second}` : first)];
}

/**
 * Reads a package's manifest and licence files.
 * @param {string} dir - its path from the repository's root
 * @returns {EmbeddedPackage} its `text` is empty when it ships none
 */
function readPackage(dir) {
  const path = join(ROOT, dir);
  const manifest = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
  const files = readdirSync(path).filter((file) => LICENCE_FILE.test(file));

  return { name: manifest.name, dir, manifest, text: files.map((file) => readFileSync(join(path, file), 'utf8').trim()).join('\n\n') };
}

/**
 * Where a package's source lives, written the same for every package of one repository.
 * @param {Manifest} manifest - its package.json
 * @returns {string | undefined} the address, without its protocol
 */
function repositoryOf({ repository }) {
  const url = typeof repository === 'string' ? repository : repository?.url;

  return url?.replace(/^.*?github\.com[/:]/, 'github.com/').replace(/\.git$/, '');
}

/**
 * The licence text to show for a package: its own, else the one a package of the same repository ships, else what its manifest declares.
 * @param {EmbeddedPackage} pkg - the package
 * @param {readonly EmbeddedPackage[]} all - every package the app embeds
 * @returns {string} the text
 * @throws {Error} when the package declares no licence at all
 */
function licenceTextOf({ name, manifest, text }, all) {
  if (text) return text;
  const repository = repositoryOf(manifest);
  const siblings = all.filter((other) => other.text && repository !== undefined && repositoryOf(other.manifest) === repository);
  // The shortest: one of them may add the notices of code it alone vendors.
  const [sibling] = siblings.sort((a, b) => a.text.length - b.text.length);
  if (sibling) return sibling.text;
  if (!manifest.license) throw new Error(`${name} has no licence: neither a file nor a declaration`);

  return `${manifest.license} licence, as declared by the package, which ships no licence text.\n\nhttps://${repository ?? `www.npmjs.com/package/${name}`}`;
}

/**
 * A licence text as paragraphs a phone wraps itself: the lines cut at a column are joined, the rulers dropped.
 * @param {string} text - the text as its file holds it
 * @returns {string} the same words
 */
function unwrapped(text) {
  return text
    .replaceAll('\r\n', '\n')
    .replace(/^-{3,}$/gm, '')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
    .replace(new RegExp(`(.{${WRAPPED_FROM},})\\n(?=[^\\n])`, 'g'), '$1 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Gathers under one text everything that shares it.
 * @param {readonly { name: string, text: string }[]} items - what the app embeds
 * @returns {Licence[]} in the order of the first name of each
 */
function groupedByText(items) {
  const namesByText = new Map();
  for (const { name, text } of items) namesByText.set(text, (namesByText.get(text) ?? new Set()).add(name));

  return [...namesByText].map(([text, names]) => ({ names: [...names].sort(), text })).sort((a, b) => a.names[0].localeCompare(b.names[0], 'en'));
}

/** @returns {Licence[]} the packages, grouped by licence text */
function packageLicences() {
  const { dependencies } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const dirs = new Set([...bundledPackageDirs(), ...Object.keys(dependencies).map((name) => NODE_MODULES + name)]);
  const packages = [...dirs].filter((dir) => existsSync(join(ROOT, dir, 'package.json'))).map(readPackage);

  return groupedByText(packages.map((pkg) => ({ name: pkg.name, text: unwrapped(licenceTextOf(pkg, packages)) })));
}

/** @returns {Licence[]} the fonts, their copyright lines above the terms they share */
function fontLicences() {
  const fonts = readdirSync(FONT_LICENCES).map((file) => {
    const text = readFileSync(join(FONT_LICENCES, file), 'utf8');
    const termsAt = text.indexOf(FONT_TERMS);
    if (termsAt < 0) throw new Error(`${file} does not hold the SIL Open Font License`);

    return { name: file.replace(/\.txt$/, ''), copyright: text.slice(0, termsAt).trim(), text: unwrapped(text.slice(termsAt)) };
  });
  const copyrightByName = new Map(fonts.map(({ name, copyright }) => [name, copyright]));

  return groupedByText(fonts).map(({ names, text }) => ({ names, text: `${names.map((name) => copyrightByName.get(name)).join('\n')}\n\n${text}` }));
}

const licences = [...packageLicences(), ...fontLicences()];
writeFileSync(OUT, `${JSON.stringify(licences, null, 2)}\n`);
console.log(`${licences.reduce((count, { names }) => count + names.length, 0)} components under ${licences.length} licence texts.`);
