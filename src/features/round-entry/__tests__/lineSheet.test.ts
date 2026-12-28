import { describe, expect, it } from '@jest/globals';
import { readSheet, textsOfEntries, withBlanksAtZero } from '@/features/round-entry/lines/utils/lineSheet';
import { aSheetGame, SHEET_LINES } from '@/test/aSheetGame';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

const { participants, rulesSnapshot } = aSheetGame();
const read = (texts: Record<string, Record<string, string>>) => readSheet(bySeat(texts), SHEET_LINES, participants, rulesSnapshot);

describe('readSheet', () => {
  it('adds the filled boxes of each seat and leaves the empty ones out of the sheet', () => {
    const reading = read({ a: { trees: '12', 'custom-1': ' ', penalties: '2' }, b: { trees: '' } });

    expect(reading.entries).toEqual({ a: { trees: 12, penalties: 2 }, b: {} });
    expect(reading.totals).toEqual({ a: 10, b: null });
    expect(reading.isReady).toBe(false);
  });

  it('is ready once every seat has a box filled', () => {
    expect(read({ a: { trees: '0' }, b: { penalties: '3' } }).isReady).toBe(true);
  });

  it.each([
    ['a negative value on a subtracted line', '-3', 'negative'],
    ['a text that is no whole number', '12.', 'notInteger'],
    ['a sign alone', '-', 'notInteger'],
  ])('refuses %s, and names its box', (_name, text, error) => {
    const reading = read({ a: { trees: '4' }, b: { trees: '5', penalties: text } });

    expect(reading.refused).toMatchObject({ participant: { id: 'b' }, box: { id: 'penalties' }, error });
    expect(reading.isReady).toBe(false);
  });
});

describe('withBlanksAtZero', () => {
  it('fills the blank boxes of the given seats, except a seat with nothing typed', () => {
    const texts = bySeat({ a: { trees: '12', 'custom-1': ' ' }, b: { trees: '' }, c: { penalties: '2' } });
    const [a, b] = participants.map(({ id }) => id);

    expect(withBlanksAtZero(texts, SHEET_LINES, [required(a, 'a'), required(b, 'b')])).toEqual({
      a: { trees: '12', 'custom-1': '0', penalties: '0' },
      b: { trees: '' },
      c: { penalties: '2' },
    });
  });
});

describe('textsOfEntries', () => {
  it('shows each saved value in its box', () => {
    expect(textsOfEntries(bySeat({ a: { trees: 7, penalties: 0 } }))).toEqual({ a: { trees: '7', penalties: '0' } });
  });
});
