import { beforeEach, describe, expect, it } from '@jest/globals';
import { parseBackup } from '@/domain/backup/backup';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { CALCULATORS } from '@/domain/game/calculators';
import { checkEnd } from '@/domain/game/endConditions';
import { addToTotal, DEFAULT_RULES, ranking } from '@/domain/game/scoring';
import { targetEndOf } from '@/domain/game/targetEnd';
import { templateRules } from '@/domain/game/templateRules';
import type { Calculator, Game, Rules, TargetEnd } from '@/domain/game/types';
import { keysOf } from '@/lib/records';
import { required } from '@/test/required';
import { strayFields } from '@/test/strayFields';
import type { TestApp } from '@/test/testApp';
import { createTestApp } from '@/test/testApp';

/** Rules that set a target end and a floor on totals, whatever the calculator reads. */
const STRAY: Rules = { ...DEFAULT_RULES, allowNegative: true, targetScore: 100, onTarget: 'immediate', floorAtZero: true };

const calculators: readonly (Calculator | undefined)[] = [undefined, ...keysOf(CALCULATORS)];

/** Free entry, which reads every field, and one sheet, which does not: applicableRules.test.ts goes through the others. */
const READER_KINDS: readonly (Calculator | undefined)[] = [undefined, 'tarot'];

/** The same rules with and without negative scores: a stored game can hold a negative round whatever its `allowNegative`. */
const shapes: readonly (readonly [string, Rules])[] = [
  ['with negative scores', STRAY],
  ['without negative scores', { ...STRAY, allowNegative: false }],
];

/** The target end of rules as written: only free entry reads it, every calculator finishes the round. */
const targetEndWritten = (rules: Rules): TargetEnd =>
  rules.targetScore !== undefined && rules.calculator === undefined ? (rules.onTarget ?? 'finishRound') : 'finishRound';

/** A round of -500 on a total of 300 for rules as written: only free entry floors it. */
const totalWritten = (rules: Rules): number => (rules.floorAtZero && rules.calculator === undefined ? 0 : -200);

/** The rules without the fields their calculator does not read, found by the matrix of the readers (strayFields). */
function withoutStrayFields(rules: Rules): Record<string, unknown> {
  const stray = strayFields(rules);

  return Object.fromEntries(Object.entries(rules).filter(([field]) => !stray.includes(field)));
}

const ROUNDS = [
  { index: 1, scores: { a: 300 } },
  { index: 2, scores: { a: -500 } },
];

/** A game as the database or a file holds it, with `rules` as written. */
const storedGame = (rules: unknown): unknown => ({
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: rules,
  participants: [{ id: 'a', guestName: 'J1', color: 0 }],
  rounds: ROUNDS,
  status: 'running',
  startedAt: 1,
});

const decodedGame = (stored: unknown): Game => {
  const result = decodeGame(stored);

  return required(result.ok ? result.value : undefined, 'a decoded game');
};

const readBack = ({ rulesSnapshot }: Pick<Game, 'rulesSnapshot'>): { targetEnd: TargetEnd; total: number } => ({
  targetEnd: targetEndOf(rulesSnapshot),
  total: addToTotal(300, -500, rulesSnapshot),
});

const seats = [{ guestName: 'J1', color: 0 }];

let app: TestApp;

beforeEach(async () => {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
});

/** Each shape of rules as written for each of `kinds`, by name. */
const writtenFor = (kinds: readonly (Calculator | undefined)[]): (readonly [string, Rules])[] =>
  shapes.flatMap(([shape, rules]) =>
    kinds.map((calculator) => [`${calculator ?? 'free'} ${shape}`, { ...rules, ...(calculator === undefined ? {} : { calculator }) }] as const)
  );

describe.each(writtenFor(READER_KINDS))('the rules of a %s game', (_name, written) => {
  const expected = { targetEnd: targetEndWritten(written), total: totalWritten(written) };

  it('end the game and floor its totals as written when read back from storage', () => {
    expect(readBack(decodedGame(storedGame(written)))).toEqual(expected);
  });

  it('end the game and floor its totals as written when the game starts', async () => {
    const game = await app.services.games.start({ templateId: null, name: 'Test', rules: written, participants: seats });

    expect(readBack(game)).toEqual(expected);
  });

  it('end the game and floor its totals as written when it starts from a stored template', async () => {
    const decoded = decodeTemplate({ ...written, id: 't1', name: 'Test', createdAt: 1 });
    const template = required(decoded.ok ? decoded.value : undefined, 'a decoded template');

    const game = await app.services.games.start({ templateId: null, name: 'Test', rules: templateRules(template), participants: seats });

    expect(readBack(game)).toEqual(expected);
  });

  it('end the game and floor its totals as written when restored from a backup file', () => {
    const file = JSON.stringify({ app: 'scorify', version: 4, exportedAt: 1, players: [], templates: [], games: [storedGame(written)] });
    const parsed = parseBackup(file);

    expect(readBack(required(parsed.ok ? parsed.backup.games[0] : undefined, 'a restored game'))).toEqual(expected);
  });
});

it.each(writtenFor(calculators))(
  'a %s game ends and ranks as under the same rules without the fields its calculator does not read',
  (_name, written) => {
    const game = decodedGame(storedGame(written));
    const clean = decodedGame(storedGame(withoutStrayFields(written)));

    expect(checkEnd(game)).toEqual(checkEnd(clean));
    expect(ranking(game)).toEqual(ranking(clean));
  }
);
