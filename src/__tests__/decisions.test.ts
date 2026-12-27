import { describe, expect, it } from '@jest/globals';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '../..');
const DECISIONS = join(ROOT, 'docs/decisions');
const TEXT_FILE = /\.(?:[cm]?[jt]sx?|jsonc?|ya?ml|md)$/;

/** « décision 0008 », « decisions 0008, 0009 and 0010 »: the word, then every number listed after it. */
const CITATION = /d[eé]cisions?\s+\d{4}(?:(?:\s*,\s*|\s+(?:and|et|ou|or|à|to)\s+)\d{4})*/giu;

describe('decisions', () => {
  it('exist when the code or the documentation cites them', () => {
    const known = new Set(decisionFiles().map(numberOf));

    const missing = trackedTexts().flatMap((path) =>
      citedNumbers(readFileSync(join(ROOT, path), 'utf8'))
        .filter((number) => !known.has(number))
        .map((number) => `${path}: ${number}`)
    );

    expect(missing).toEqual([]);
  });

  it('are all listed in the index', () => {
    const index = readFileSync(join(DECISIONS, 'README.md'), 'utf8');
    const linked = [...index.matchAll(/^\| \[\d{4}\]\((.+?)\)/gm)].map((match) => match[1]);

    expect(linked).toEqual(decisionFiles());
  });
});

describe('cited decisions', () => {
  it.each([
    ['one number', '(decision 0008)', ['0008']],
    ['a link', '[décision 0008](decisions/0008-services.md)', ['0008']],
    ['a list', 'Complète les décisions 0008, 0009 et 0010.', ['0008', '0009', '0010']],
    ['a citation split over two lines', 'decision\n0008', ['0008']],
    ['no citation', 'the year 2026, the decision of 12 people', []],
  ])('are read from %s', (_, text, numbers) => {
    expect(citedNumbers(text)).toEqual(numbers);
  });
});

function citedNumbers(text: string): string[] {
  return (text.match(CITATION) ?? []).flatMap((citation) => citation.match(/\d{4}/g) ?? []);
}

/** The text files Git tracks or would add; this file, whose examples are no citations, aside. */
function trackedTexts(): string[] {
  const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' });

  return listed.split('\n').filter((path) => TEXT_FILE.test(path) && !path.endsWith('package-lock.json') && !__filename.endsWith(path));
}

function decisionFiles(): string[] {
  return readdirSync(DECISIONS)
    .filter((name) => /^\d{4}-/.test(name))
    .sort();
}

function numberOf(file: string): string {
  return file.slice(0, 4);
}
