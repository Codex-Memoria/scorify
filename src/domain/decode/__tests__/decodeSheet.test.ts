import { describe, expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { MAX_SHEET_BOXES } from '@/domain/game/sheetLines';
import { appendSheet } from '@/domain/game/sheetRounds';
import { aSheetGame, SHEET_LINES } from '@/test/aSheetGame';
import { bySeat } from '@/test/seats';

const SHEET = bySeat({ a: { trees: 3, penalties: 1 }, b: { 'custom-1': 2 } });

const stored = (): Record<string, unknown> => ({ ...aSheetGame(), rounds: appendSheet(aSheetGame(), SHEET), status: 'running' });

const template = (sheetLines: unknown): unknown => ({ ...aSheetGame().rulesSnapshot, sheetLines, id: 't1', name: 'Mine', createdAt: 0 });

describe('a game scored on a sheet', () => {
  it('reads back its lines and what each seat typed', () => {
    expect(decodeGame(stored())).toEqual({ ok: true, value: stored() });
  });

  it.each([
    ['a seat that is not at the table', bySeat({ c: { trees: 1 } })],
    ['a line the game does not have', bySeat({ a: { elk: 1 } })],
    ['a value that is not a number', { a: { trees: '3' } }],
  ])('is refused with %s', (_name, sheet) => {
    const [round] = appendSheet(aSheetGame(), SHEET);

    expect(decodeGame({ ...stored(), rounds: [{ ...round, sheet }] }).ok).toBe(false);
  });
});

describe('the lines of a saved game', () => {
  it.each([
    ['its lines', SHEET_LINES],
    ['no line, the choice of one total', []],
    ['a line of several boxes', [{ id: 'trees' }, { id: 'animals', boxes: 8 }]],
  ])('reads back %s', (_name, lines) => {
    expect(decodeTemplate(template(lines))).toMatchObject({ ok: true, value: { sheetLines: lines } });
  });

  it.each([
    ['a line neither named nor known', [{ id: 'custom-1' }]],
    ['two lines sharing an id', [{ id: 'trees' }, { id: 'trees' }]],
    ['a key this version does not know', [{ id: 'trees', weight: 2 }]],
    ['a line without a box', [{ id: 'animals', boxes: 0 }]],
    [
      'too many boxes over its lines',
      [
        { id: 'trees', boxes: 11 },
        { id: 'water', boxes: 10 },
      ],
    ],
    [
      'a line named as another’s second box',
      [
        { id: 'trees', boxes: 2 },
        { id: 'trees#2', name: 'L' },
      ],
    ],
    ['a line whose id every record answers to', [{ id: 'constructor', name: 'L' }]],
    ['too many lines', Array.from({ length: MAX_SHEET_BOXES + 1 }, (_, i) => ({ id: `custom-${i}`, name: 'L' }))],
  ])('is refused with %s', (_name, lines) => {
    expect(decodeTemplate(template(lines)).ok).toBe(false);
  });
});
