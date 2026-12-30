import { describe, expect, it } from '@jest/globals';
import { readSheet } from '@/features/round-entry/lines/utils/lineSheet';
import { aSheetGame, SHEET_LINES } from '@/test/aSheetGame';
import { bySeat } from '@/test/seats';

const { participants, rulesSnapshot } = aSheetGame();
const read = (texts: Record<string, Record<string, string>>) => readSheet(bySeat(texts), SHEET_LINES, participants, rulesSnapshot);

describe('readSheet', () => {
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
