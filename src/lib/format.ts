import type { EpochMs } from './epoch';
import { itemAt } from './list';

/** The app's languages as ISO 639-1 codes; each one has its dictionary in `src/i18n`. */
export const LOCALES = ['fr', 'en', 'de', 'es', 'it', 'pt', 'nl', 'pl'] as const;
/** One of the app's languages. */
export type Locale = (typeof LOCALES)[number];

/** Short month names, written out so formatting never depends on the engine's Intl data. */
const MONTHS: Readonly<Record<Locale, readonly string[]>> = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
  it: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
  pt: ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
  nl: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
  pl: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
};
/** Long month names, written out for the same reason. */
const MONTHS_LONG: Readonly<Record<Locale, readonly string[]>> = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
  // Nominative: used alone with the year (« wrzesień 2026 »).
  pl: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'],
};
/** Thousands separator: a no-break space where that is the norm, a dot or comma elsewhere. */
const THOUSANDS: Readonly<Record<Locale, string>> = { fr: '\u00A0', en: ',', de: '.', es: '.', it: '.', pt: '\u00A0', nl: '.', pl: '\u00A0' };
/** Today and yesterday, in that order. */
const RELATIVE_DAY_WORDS: Readonly<Record<Locale, readonly [string, string]>> = {
  fr: ['Aujourd’hui', 'Hier'],
  en: ['Today', 'Yesterday'],
  de: ['Heute', 'Gestern'],
  es: ['Hoy', 'Ayer'],
  it: ['Oggi', 'Ieri'],
  pt: ['Hoje', 'Ontem'],
  nl: ['Vandaag', 'Gisteren'],
  pl: ['Dziś', 'Wczoraj'],
};
const DECIMAL: Readonly<Record<Locale, string>> = { fr: ',', en: '.', de: ',', es: ',', it: ',', pt: ',', nl: ',', pl: ',' };

/** A day and its short month. German writes the day as an ordinal; Spanish and Portuguese put « de » in between. */
const SHORT_DATES: Readonly<Record<Locale, (day: number, month: string) => string>> = {
  fr: (day, month) => `${day} ${month}`,
  en: (day, month) => `${month} ${day}`,
  de: (day, month) => `${day}. ${month}`,
  es: (day, month) => `${day} de ${month}`,
  it: (day, month) => `${day} ${month}`,
  pt: (day, month) => `${day} de ${month}`,
  nl: (day, month) => `${day} ${month}`,
  pl: (day, month) => `${day} ${month}`,
};

/** What joins a full month to its year: « de » in Spanish and Portuguese, a space elsewhere. */
const MONTH_YEAR_JOINS: Readonly<Record<Locale, string>> = { fr: ' ', en: ' ', de: ' ', es: ' de ', it: ' ', pt: ' de ', nl: ' ', pl: ' ' };

/** What goes before « % »: a no-break space in French, German and Polish, nothing elsewhere. */
const PERCENT_SPACES: Readonly<Record<Locale, string>> = { fr: '\u00A0', en: '', de: '\u00A0', es: '', it: '', pt: '', nl: '', pl: '\u00A0' };

/** English ordinal suffixes by last digit; every other digit, and 11 to 13, take « th ». */
const ENGLISH_SUFFIXES: Readonly<Partial<Record<number, string>>> = { 1: 'st', 2: 'nd', 3: 'rd' };

/** Each language's ordinal: a language added without one does not compile. */
const ORDINALS: Readonly<Record<Locale, (rank: number) => string>> = {
  fr: (rank) => (rank === 1 ? '1er' : `${rank}e`),
  en: englishOrdinal,
  de: (rank) => `${rank}.`,
  es: (rank) => `${rank}.º`,
  it: (rank) => `${rank}º`,
  pt: (rank) => `${rank}.º`,
  nl: (rank) => `${rank}e`,
  pl: (rank) => `${rank}.`,
};

/** "2 400" in French, "2,400" in English, "2.400" in German…; "−1 500" for negatives. */
export function formatScore(value: number, locale: Locale): string {
  const sign = value < 0 ? '−' : '';
  const digits = Math.abs(Math.trunc(value)).toString();
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS[locale]);
}

/** "+400", "−100", "0". */
export function formatDelta(value: number, locale: Locale): string {
  if (value > 0) return '+' + formatScore(value, locale);
  return formatScore(value, locale);
}

/** Card points to the half point, as the Tarot counts them: "40,5" in French, "40.5" in English. */
export function formatHalfPoints(value: number, locale: Locale): string {
  return Number.isInteger(value) ? String(value) : `${Math.trunc(value)}${DECIMAL[locale]}5`;
}

/** An axis label: « 1,3k » in French, « 1.3k » in English, from a thousand on; a whole number below, « −12 » for negatives. */
export function formatShort(value: number, locale: Locale): string {
  const sign = value < 0 ? '−' : '';
  const size = Math.abs(value);
  if (size < 1000) return sign + String(Math.round(size));
  const thousands = Math.round(size / 100) / 10;
  return `${sign}${String(thousands).replace('.', DECIMAL[locale])}k`;
}

/** The smallest gap formatShort writes apart around `size`: 1 for whole numbers, 100 from a thousand on (one decimal of « k »). */
export function shortStep(size: number): number {
  return Math.abs(size) < 1000 ? 1 : 100;
}

/** "07" for 7, "12" for 12: at least two digits. */
export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** "Aujourd’hui" / "Today", "Hier" / "Yesterday", then a short date. */
export function formatRelativeDay(atMs: EpochMs, nowMs: EpochMs, locale: Locale): string {
  const days = Math.round((startOfDay(nowMs) - startOfDay(atMs)) / 86_400_000);
  if (days === 0) return RELATIVE_DAY_WORDS[locale][0];
  if (days === 1) return RELATIVE_DAY_WORDS[locale][1];
  return formatShortDate(atMs, locale);
}

function startOfDay(atMs: EpochMs): EpochMs {
  const d = new Date(atMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Day and short month, without the year: "21 sept." in French, "Sep 21" in English, "21. Sept." in German. */
export function formatShortDate(atMs: EpochMs, locale: Locale): string {
  const d = new Date(atMs);
  return SHORT_DATES[locale](d.getDate(), itemAt(MONTHS[locale], d.getMonth(), 'Short month'));
}

/** Full month and year: "septembre 2026" in French, "septiembre de 2026" in Spanish. */
export function formatMonthYear(atMs: EpochMs, locale: Locale): string {
  const d = new Date(atMs);
  return `${MONTHS_LONG[locale][d.getMonth()]}${MONTH_YEAR_JOINS[locale]}${d.getFullYear()}`;
}

/** "75 %" with a no-break space where the language puts one, "75%" otherwise. */
export function formatPercent(ratio: number, locale: Locale): string {
  return `${Math.round(ratio * 100)}${PERCENT_SPACES[locale]}%`;
}

/** "Ana", "Ana et Ben", "Ana, Ben et Cléo", with the language's word for "and" (spaces included). */
export function formatList(items: readonly string[], and: string): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')}${and}${items[items.length - 1]}`;
}

/** "1er", "2e" / "1st", "2nd", "3rd", "11th" / "1." / "1.º" / "1º" / "1e". */
export function ordinal(rank: number, locale: Locale): string {
  return ORDINALS[locale](rank);
}

/** « 1st », « 2nd », « 3rd », « 11th ». */
function englishOrdinal(rank: number): string {
  const teen = rank % 100 >= 11 && rank % 100 <= 13;
  const suffix = teen ? 'th' : (ENGLISH_SUFFIXES[rank % 10] ?? 'th');
  return `${rank}${suffix}`;
}

/** Numbers, dates and ranks written the way one language writes them; each dictionary holds its own. */
export interface Formats {
  readonly score: (value: number) => string;
  readonly delta: (value: number) => string;
  readonly halfPoints: (value: number) => string;
  readonly relativeDay: (atMs: EpochMs, nowMs: EpochMs) => string;
  readonly shortDate: (atMs: EpochMs) => string;
  readonly monthYear: (atMs: EpochMs) => string;
  readonly percent: (ratio: number) => string;
  readonly short: (value: number) => string;
  readonly ordinal: (rank: number) => string;
}

/** The formats of one language, bound once by its dictionary. */
export function formatsOf(locale: Locale): Formats {
  return {
    score: (value) => formatScore(value, locale),
    delta: (value) => formatDelta(value, locale),
    halfPoints: (value) => formatHalfPoints(value, locale),
    relativeDay: (atMs, nowMs) => formatRelativeDay(atMs, nowMs, locale),
    shortDate: (atMs) => formatShortDate(atMs, locale),
    monthYear: (atMs) => formatMonthYear(atMs, locale),
    percent: (ratio) => formatPercent(ratio, locale),
    short: (value) => formatShort(value, locale),
    ordinal: (rank) => ordinal(rank, locale),
  };
}
