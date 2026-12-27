import { describe, expect, it } from '@jest/globals';
import {
  formatDelta,
  formatHalfPoints,
  formatList,
  formatShort,
  formatsOf,
  formatMonthYear,
  formatPercent,
  formatRelativeDay,
  formatScore,
  formatShortDate,
  LOCALES,
  ordinal,
  pad2,
  shortStep,
} from '@/lib/format';
import { parseScore } from '@/lib/parseNumber';

const sept21 = new Date(2026, 8, 21, 12).getTime();
const midMonths2026 = Array.from({ length: 12 }, (_, month) => new Date(2026, month, 15).getTime());

describe('formats per language', () => {
  it.each([
    [12400, 'fr', '12\u00A0400'],
    [12400, 'en', '12,400'],
    [-12400, 'de', '−12.400'],
    [12400, 'es', '12.400'],
    [12400, 'it', '12.400'],
    [12400, 'nl', '12.400'],
    [12400, 'pt', '12\u00A0400'],
    [12400, 'pl', '12\u00A0400'],
    [1234567, 'fr', '1\u00A0234\u00A0567'],
    [-1500, 'fr', '−1\u00A0500'],
    [700, 'fr', '700'],
  ] as const)('groups thousands the local way: %i in %s', (value, locale, expected) => {
    expect(formatScore(value, locale)).toBe(expected);
  });

  it('reads back the score it wrote, in every language', () => {
    for (const locale of LOCALES) expect(parseScore(formatScore(-1234567, locale))).toBe(-1234567);
  });
});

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

  it.each(LOCALES)('writes twelve distinct short dates in %s', (locale) => {
    const written = midMonths2026.map((at) => formatShortDate(at, locale));

    expect(new Set(written).size).toBe(12);
    expect(written.filter((text) => text === '' || text.includes('undefined'))).toEqual([]);
  });

  it.each(LOCALES)('writes twelve distinct months with the year in %s', (locale) => {
    const written = midMonths2026.map((at) => formatMonthYear(at, locale));

    expect(new Set(written).size).toBe(12);
    expect(written.filter((text) => text === '' || text.includes('undefined'))).toEqual([]);
  });
});

describe('formatRelativeDay', () => {
  it.each([
    ['fr', 'Aujourd’hui', 'Hier'],
    ['en', 'Today', 'Yesterday'],
    ['de', 'Heute', 'Gestern'],
    ['es', 'Hoy', 'Ayer'],
    ['it', 'Oggi', 'Ieri'],
    ['pt', 'Hoje', 'Ontem'],
    ['nl', 'Vandaag', 'Gisteren'],
    ['pl', 'Dziś', 'Wczoraj'],
  ] as const)('says today and yesterday in %s', (locale, today, yesterday) => {
    expect([formatRelativeDay(sept21, sept21, locale), formatRelativeDay(sept21, sept21 + 86_400_000, locale)]).toEqual([today, yesterday]);
  });

  it('reads yesterday for a late evening seen after midnight', () => {
    const lateEvening = new Date(2026, 8, 20, 23).getTime();
    const afterMidnight = new Date(2026, 8, 21, 0, 30).getTime();

    expect(formatRelativeDay(lateEvening, afterMidnight, 'en')).toBe('Yesterday');
  });

  it('reads today for an early morning seen late the same day', () => {
    const earlyMorning = new Date(2026, 8, 21, 0, 30).getTime();
    const lateEvening = new Date(2026, 8, 21, 23, 59).getTime();

    expect(formatRelativeDay(earlyMorning, lateEvening, 'en')).toBe('Today');
  });

  it('reads a short date for a day after the current one', () => {
    const tomorrow = new Date(2026, 8, 22, 12).getTime();

    expect(formatRelativeDay(tomorrow, sept21, 'fr')).toBe('22 sept.');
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

describe('pad2', () => {
  it('writes a number on two digits at least', () => {
    expect([pad2(7), pad2(12), pad2(105)]).toEqual(['07', '12', '105']);
  });
});

describe('axis labels', () => {
  it('shorten thousands with the language’s decimal mark and sign negatives with a minus', () => {
    expect([formatShort(1250, 'fr'), formatShort(1250, 'en'), formatShort(-2000, 'fr')]).toEqual(['1,3k', '1.3k', '−2k']);
    expect([formatShort(999.4, 'fr'), formatShort(-12.4, 'en'), formatShort(0, 'en')]).toEqual(['999', '−12', '0']);
  });

  it('come shortened from a language’s bound formats, as the chart’s value axis takes them', () => {
    expect([formatsOf('fr').short(1250), formatsOf('en').short(1250)]).toEqual(['1,3k', '1.3k']);
  });

  it('give the smallest gap they write apart: 1 below a thousand, 100 from there on', () => {
    expect([shortStep(999), shortStep(-12), shortStep(1000), shortStep(-2500)]).toEqual([1, 1, 100, 100]);
  });
});

describe('the formats a language binds', () => {
  const english = formatsOf('en');

  it.each([
    ['score', english.score(-12400), '−12,400'],
    ['delta', english.delta(2400), '+2,400'],
    ['halfPoints', english.halfPoints(40.5), '40.5'],
    ['relativeDay', english.relativeDay(sept21, sept21), 'Today'],
    ['shortDate', english.shortDate(sept21), 'Sep 21'],
    ['monthYear', english.monthYear(sept21), 'September 2026'],
    ['percent', english.percent(0.75), '75%'],
    ['ordinal', english.ordinal(3), '3rd'],
  ])('write %s in the language they are bound to', (_name, written, expected) => {
    expect(written).toBe(expected);
  });
});

describe('formatDelta', () => {
  it('writes a gain with its plus, a loss with its minus and zero bare', () => {
    expect([formatDelta(400, 'fr'), formatDelta(-100, 'fr'), formatDelta(0, 'fr')]).toEqual(['+400', '−100', '0']);
  });
});

describe('formatList', () => {
  it('joins with commas and the last « and »', () => {
    expect(formatList([], ' et ')).toBe('');
    expect(formatList(['Ana'], ' et ')).toBe('Ana');
    expect(formatList(['Ana', 'Ben'], ' et ')).toBe('Ana et Ben');
    expect(formatList(['Ana', 'Ben', 'Cléo'], ' and ')).toBe('Ana, Ben and Cléo');
  });
});

describe('half points', () => {
  it.each([
    [40.5, 'fr', '40,5'],
    [40.5, 'en', '40.5'],
    [40.5, 'de', '40,5'],
    [40.5, 'es', '40,5'],
    [40.5, 'it', '40,5'],
    [40.5, 'pt', '40,5'],
    [40.5, 'nl', '40,5'],
    [40.5, 'pl', '40,5'],
    [41, 'de', '41'],
  ] as const)('writes them the local way: %d in %s', (value, locale, expected) => {
    expect(formatHalfPoints(value, locale)).toBe(expected);
  });
});
