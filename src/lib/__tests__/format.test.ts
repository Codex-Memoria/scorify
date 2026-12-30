import { describe, expect, it } from '@jest/globals';
import { formatDelta, formatShort, formatMonthYear, formatPercent, formatRelativeDay, formatShortDate, ordinal, shortStep } from '@/lib/format';

const sept21 = new Date(2026, 8, 21, 12).getTime();

describe('every language', () => {
  it.each([
    ['fr', '21 sept.', 'septembre 2026', '2e', '75\u00A0%'],
    ['en', 'Sep 21', 'September 2026', '2nd', '75%'],
    ['de', '21. Sept.', 'September 2026', '2.', '75\u00A0%'],
    ['es', '21 de sept', 'septiembre de 2026', '2.º', '75%'],
    ['it', '21 set', 'settembre 2026', '2º', '75%'],
    ['pt', '21 de set.', 'setembro de 2026', '2.º', '75%'],
    ['nl', '21 sep', 'september 2026', '2e', '75%'],
    ['pl', '21 wrz', 'wrzesień 2026', '2.', '75\u00A0%'],
  ] as const)('writes its own dates, ordinals and percents in %s', (locale, shortDate, monthYear, second, percent) => {
    expect(formatRelativeDay(sept21, sept21 + 3 * 86_400_000, locale)).toBe(shortDate);
    expect([formatShortDate(sept21, locale), formatMonthYear(sept21, locale), ordinal(2, locale), formatPercent(0.75, locale)]).toEqual([
      shortDate,
      monthYear,
      second,
      percent,
    ]);
  });
});

describe('formatRelativeDay', () => {
  it('reads yesterday for a late evening seen after midnight', () => {
    const lateEvening = new Date(2026, 8, 20, 23).getTime();
    const afterMidnight = new Date(2026, 8, 21, 0, 30).getTime();

    expect(formatRelativeDay(lateEvening, afterMidnight, 'en')).toBe('Yesterday');
  });
});

describe('ordinal', () => {
  it.each([
    [1, 'en', '1st'],
    [2, 'en', '2nd'],
    [3, 'en', '3rd'],
    [4, 'en', '4th'],
    [11, 'en', '11th'],
    [12, 'en', '12th'],
    [13, 'en', '13th'],
    [21, 'en', '21st'],
    [22, 'en', '22nd'],
    [23, 'en', '23rd'],
    [101, 'en', '101st'],
    [111, 'en', '111th'],
    [1, 'fr', '1er'],
    [2, 'fr', '2e'],
  ] as const)('writes %i in %s as %s', (rank, locale, expected) => {
    expect(ordinal(rank, locale)).toBe(expected);
  });
});

describe('axis labels', () => {
  it('shorten thousands with the language’s decimal mark and sign negatives with a minus', () => {
    expect([formatShort(1250, 'fr'), formatShort(1250, 'en'), formatShort(-2000, 'fr')]).toEqual(['1,3k', '1.3k', '−2k']);
    expect([formatShort(999.4, 'fr'), formatShort(-12.4, 'en'), formatShort(0, 'en')]).toEqual(['999', '−12', '0']);
  });

  it('give the smallest gap they write apart: 1 below a thousand, 100 from there on', () => {
    expect([shortStep(999), shortStep(-12), shortStep(1000), shortStep(-2500)]).toEqual([1, 1, 100, 100]);
  });
});

describe('formatDelta', () => {
  it('writes a gain with its plus, a loss with its minus and zero bare', () => {
    expect([formatDelta(400, 'fr'), formatDelta(-100, 'fr'), formatDelta(0, 'fr')]).toEqual(['+400', '−100', '0']);
  });
});
