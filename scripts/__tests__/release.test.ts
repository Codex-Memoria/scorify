import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

const SCRIPT = resolve('scripts/release.mjs');

let repository = '';

const git = (...args: readonly string[]): void => {
  const identity = ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null'];
  execFileSync('git', [...identity, ...args], { cwd: repository, stdio: 'ignore' });
};

const writeVersion = (version: string): void => {
  writeFileSync(join(repository, 'app.json'), `{\n  "expo": {\n    "name": "App",\n    "version": "${version}"\n  }\n}\n`);
  writeFileSync(join(repository, 'package.json'), `{\n  "name": "app",\n  "version": "${version}"\n}\n`);
};

const commit = (message: string): void => git('commit', '--allow-empty', '-m', message);

const release = (command: string) => {
  const { status, stdout, stderr } = spawnSync('node', [SCRIPT, command], { cwd: repository, encoding: 'utf8' });

  return { ok: status === 0, printed: stdout.trim(), stderr };
};

const versionIn = (file: string): string => {
  const content = JSON.parse(readFileSync(join(repository, file), 'utf8'));

  return content.expo?.version ?? content.version;
};

beforeEach(() => {
  repository = mkdtempSync(join(tmpdir(), 'scorify-release-'));
  writeVersion('1.0.0');
  git('init', '-b', 'main');
  git('add', '.');
  commit('feat: count the points');
});

afterEach(() => rmSync(repository, { recursive: true }));

describe('the version to release', () => {
  it('is the one already written, before the first release', () => {
    expect(release('check')).toMatchObject({ ok: true, printed: '1.0.0' });
  });

  it.each([
    ['a patch for a fix', ['fix(game): keep the order'], '1.0.1'],
    ['a patch for work nobody sees', ['docs: explain the release', 'build(deps): bump expo'], '1.0.1'],
    ['a minor for a feature among fixes', ['fix: keep the order', 'feat(game): add a timer', 'fix: stop the timer'], '1.1.0'],
    ['a major for a type marked as breaking', ['feat(data)!: store the rounds apart', 'feat: add a timer'], '2.0.0'],
    ['a major for a breaking change told in the body', ['refactor: store the rounds apart\n\nBREAKING CHANGE: old backups are refused'], '2.0.0'],
    ['a patch for a body that only speaks of a feature', ['fix: keep the order\n\nfeat: is not the type of this commit'], '1.0.1'],
  ])('is %s', (_what, messages, expected) => {
    git('tag', 'v1.0.0');
    messages.forEach(commit);

    expect(release('bump')).toMatchObject({ ok: true, printed: expected });
    expect([versionIn('app.json'), versionIn('package.json')]).toEqual([expected, expected]);
    expect(release('check').ok).toBe(true);
  });

  it('counts from the highest release, neither from the newest tag nor from a candidate', () => {
    for (const tag of ['v1.10.0', 'v1.9.0', 'v2.0.0-rc1']) git('tag', tag);
    commit('fix: keep the order');

    expect(release('bump').printed).toBe('1.10.1');
  });

  it('is refused while the code holds another one, with the command that sets it', () => {
    git('tag', 'v1.0.0');
    commit('feat: add a timer');

    for (const command of ['check', 'candidate', 'final']) {
      const { ok, printed, stderr } = release(command);
      expect({ ok, printed }).toEqual({ ok: false, printed: '' });
      expect(stderr).toContain('The commits call for 1.1.0, app.json holds 1.0.0 and package.json 1.0.0. Run: npm run release:version');
    }
  });

  it('is refused when nothing changed since the last release', () => {
    git('tag', 'v1.0.0');

    expect(release('final').stderr).toContain('Nothing to release');
  });
});

describe('the tag', () => {
  it('counts the candidates of a version, past nine', () => {
    expect(release('candidate').printed).toBe('v1.0.0-rc1');
    for (const number of [1, 2, 9, 10]) git('tag', `v1.0.0-rc${number}`);
    commit('fix: keep the order');

    expect(release('candidate').printed).toBe('v1.0.0-rc11');
  });

  it('starts at the first candidate again when a feature joins the beta', () => {
    git('tag', 'v1.0.0');
    commit('fix: keep the order');
    git('tag', 'v1.0.1-rc1');
    commit('feat: add a timer');
    release('bump');

    expect(release('candidate').printed).toBe('v1.1.0-rc1');
  });

  it('is not given twice to one commit', () => {
    git('tag', 'v1.0.0-rc1');

    expect(release('candidate').stderr).toContain('This commit already is v1.0.0-rc1');
  });

  it('of a release carries no candidate number', () => {
    git('tag', 'v1.0.0-rc3');

    expect(release('final').printed).toBe('v1.0.0');
  });
});
