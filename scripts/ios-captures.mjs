import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { setTimeout as wait } from 'node:timers/promises';
import { sampleRecords } from './sample-games.ts';

/**
 * Captures the app's screens for the stores, on an iPhone simulator filled with sample games. Needs macOS and Xcode.
 *   node scripts/ios-captures.mjs APP DEVICE FOLDER
 * APP is the .app built for the simulator, DEVICE the name of an iPhone and FOLDER where the captures go, by language.
 */

const APP_ID = 'fr.codexmemoria.scorify';
const SCHEME = 'scorify';
const LOCALES = ['fr', 'en'];
const DEFAULT_THEME = 'classic';
/** The screens a store page shows, by the name of their capture. */
const SCREENS = {
  home: '',
  game: 'game/running',
  calculator: 'game/dice/yams',
  round: 'game/running/round',
  podium: 'game/finished',
  history: 'history',
  player: 'players/p-lea',
  catalogue: 'games/choose',
  themes: 'themes',
};
const OTHER_THEMES = ['cards', 'toys', 'candy', 'pixel', 'knight', 'rock', 'vault', 'galaxy', 'ancient', 'wood', 'contrast'];
/** The launch animation lasts 3 s, and a simulator draws the first screen slowly. */
const LAUNCH_MS = 12_000;
const SCREEN_MS = 4_000;
/** A new simulator greets its owner with notifications in its first minutes, over the screen to capture. */
const GREETINGS_MS = 120_000;

const [app, deviceName, folder] = process.argv.slice(2);
if (!app || !deviceName || !folder) throw new Error('Usage: node scripts/ios-captures.mjs APP DEVICE FOLDER');

/**
 * @param {...string} args - the arguments of simctl
 * @returns {string} what it prints
 */
const simctl = (...args) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8' }).trim();

/** @returns {string} the identifier of the newest simulator of that name */
function deviceId() {
  const { devices } = JSON.parse(simctl('list', 'devices', 'available', '--json'));
  const found = Object.values(devices)
    .flat()
    .filter(({ name }) => name === deviceName);
  if (found.length === 0) throw new Error(`No simulator named ${deviceName}`);

  return found.at(-1).udid;
}

/**
 * @param {string} databases - the folder of the app's databases, which its first launch created
 * @param {'fr' | 'en'} locale - the language of the app
 * @param {string} theme - the theme of the app
 */
function fill(databases, locale, theme) {
  const { players, templates, games, typedRounds } = sampleRecords(locale, Date.now());
  const records = new DatabaseSync(path.join(databases, 'scorify.db'));
  records.exec('DELETE FROM players; DELETE FROM templates; DELETE FROM games;');
  const player = records.prepare('INSERT INTO players (id, name, avatar, createdAt) VALUES (?, ?, ?, ?)');
  for (const { id, name, avatar, createdAt } of players) player.run(id, name, avatar, createdAt);
  const template = records.prepare('INSERT INTO templates (id, data) VALUES (?, ?)');
  for (const record of templates) template.run(record.id, JSON.stringify(record));
  const game = records.prepare('INSERT INTO games (id, status, startedAt, data) VALUES (?, ?, ?, ?)');
  for (const record of games) game.run(record.id, record.status, record.startedAt, JSON.stringify(record));
  records.close();

  const settings = new DatabaseSync(path.join(databases, 'ExpoSQLiteStorage'));
  const setting = settings.prepare('INSERT OR REPLACE INTO storage (key, value) VALUES (?, ?)');
  const answered = { tourOffered: 'done', consentQuestion: 'done', sendErrors: 'off', sendUsage: 'off' };
  for (const [key, value] of Object.entries({ ...answered, locale, theme })) setting.run(`scorify.${key}`, value);
  for (const [gameId, typed] of Object.entries(typedRounds)) setting.run(`scorify.round:${gameId}`, JSON.stringify(typed));
  settings.close();
}

/**
 * @param {string} device - the simulator, shut down
 * @returns {Promise<string>} the folder of the app's databases, once installed and opened a first time
 */
async function install(device) {
  simctl('boot', device);
  simctl('bootstatus', device, '-b');
  // iOS asks before a link opens the app, over the screen to capture. The simulator's own `defaults` writes the answer where it reads it.
  const answers = 'com.apple.launchservices.schemeapproval';
  simctl('spawn', device, 'defaults', 'write', answers, `com.apple.CoreSimulator.CoreSimulatorBridge-->${SCHEME}`, APP_ID);
  simctl('status_bar', device, 'override', '--time', '9:41', '--batteryState', 'discharging', '--batteryLevel', '100');
  simctl('status_bar', device, 'override', '--dataNetwork', 'wifi', '--wifiBars', '3', '--cellularBars', '4');
  simctl('install', device, app);
  simctl('launch', device, APP_ID);
  await wait(GREETINGS_MS);

  return path.join(simctl('get_app_container', device, APP_ID, 'data'), 'Documents/SQLite');
}

mkdirSync(folder, { recursive: true });
const device = deviceId();
const databases = await install(device);

/** @param {string} name - the capture, by language then screen */
const capture = (name) => simctl('io', device, 'screenshot', path.join(folder, `${name}.png`));

/** Closes the app and opens it again on its home screen. */
async function relaunch() {
  simctl('terminate', device, APP_ID);
  simctl('launch', device, APP_ID);
  await wait(LAUNCH_MS);
}

/**
 * @param {string} locale - the language of the app
 * @param {string} theme - the theme of the app
 */
async function reopen(locale, theme) {
  simctl('terminate', device, APP_ID);
  fill(databases, locale, theme);
  simctl('launch', device, APP_ID);
  await wait(LAUNCH_MS);
}

capture('first-launch');
for (const locale of LOCALES) {
  mkdirSync(path.join(folder, locale), { recursive: true });
  await reopen(locale, DEFAULT_THEME);
  for (const [name, route] of Object.entries(SCREENS)) {
    if (route) {
      // Without a fresh app, the sheet of the previous screen would stay under this one.
      await relaunch();
      simctl('openurl', device, `${SCHEME}://${route}`);
    }
    await wait(SCREEN_MS);
    capture(`${locale}/${name}`);
  }
  for (const theme of OTHER_THEMES) {
    await reopen(locale, theme);
    capture(`${locale}/home-${theme}`);
  }
}
