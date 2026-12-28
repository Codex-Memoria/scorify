import { describe, expect, it } from '@jest/globals';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import itDict from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';

const DAY = 24 * 60;
const WEEK_AND_19_H = 7 * DAY + 19 * 60;

/** A length in minutes, as written, as said alone and as said in the timer's sentence. */
type Row = readonly [minutes: number, written: string, spoken: string, timer: string];

const FRENCH: readonly Row[] = [
  [0, '0 min', '0 minute', 'Partie en cours depuis 0 minute'],
  [1, '1 min', '1 minute', 'Partie en cours depuis 1 minute'],
  [59, '59 min', '59 minutes', 'Partie en cours depuis 59 minutes'],
  [60, '1 h 00', '1 heure', 'Partie en cours depuis 1 heure'],
  [DAY - 1, '23 h 59', '23 heures et 59 minutes', 'Partie en cours depuis 23 heures et 59 minutes'],
  [DAY, '1 j 0 h', '1 jour', 'Partie en cours depuis 1 jour'],
  [WEEK_AND_19_H, '7 j 19 h', '7 jours et 19 heures', 'Partie en cours depuis 7 jours et 19 heures'],
  [30 * DAY, '30 j 0 h', '30 jours', 'Partie en cours depuis 30 jours'],
];

const ENGLISH: readonly Row[] = [
  [0, '0 min', '0 minutes', 'Game running for 0 minutes'],
  [1, '1 min', '1 minute', 'Game running for 1 minute'],
  [59, '59 min', '59 minutes', 'Game running for 59 minutes'],
  [60, '1 h 00', '1 hour', 'Game running for 1 hour'],
  [DAY - 1, '23 h 59', '23 hours and 59 minutes', 'Game running for 23 hours and 59 minutes'],
  [DAY, '1 d 0 h', '1 day', 'Game running for 1 day'],
  [WEEK_AND_19_H, '7 d 19 h', '7 days and 19 hours', 'Game running for 7 days and 19 hours'],
  [30 * DAY, '30 d 0 h', '30 days', 'Game running for 30 days'],
];

/** One length per tier is enough for the languages that only change the words. */
const GERMAN: readonly Row[] = [
  [1, '1 Min.', '1 Minute', 'Partie läuft seit 1 Minute'],
  [125, '2 h 05', '2 Stunden und 5 Minuten', 'Partie läuft seit 2 Stunden und 5 Minuten'],
  [DAY, '1 T 0 h', '1 Tag', 'Partie läuft seit 1 Tag'],
  [2 * DAY, '2 T 0 h', '2 Tage', 'Partie läuft seit 2 Tagen'],
  [WEEK_AND_19_H, '7 T 19 h', '7 Tage und 19 Stunden', 'Partie läuft seit 7 Tagen und 19 Stunden'],
];

const SPANISH: readonly Row[] = [
  [1, '1 min', '1 minuto', 'Partida en curso desde hace 1 minuto'],
  [125, '2 h 05', '2 horas y 5 minutos', 'Partida en curso desde hace 2 horas y 5 minutos'],
  [WEEK_AND_19_H, '7 d 19 h', '7 días y 19 horas', 'Partida en curso desde hace 7 días y 19 horas'],
];

const ITALIAN: readonly Row[] = [
  [1, '1 min', '1 minuto', 'Partita in corso da 1 minuto'],
  [125, '2 h 05', '2 ore e 5 minuti', 'Partita in corso da 2 ore e 5 minuti'],
  [WEEK_AND_19_H, '7 g 19 h', '7 giorni e 19 ore', 'Partita in corso da 7 giorni e 19 ore'],
];

const PORTUGUESE: readonly Row[] = [
  [1, '1 min', '1 minuto', 'Partida em curso há 1 minuto'],
  [125, '2 h 05', '2 horas e 5 minutos', 'Partida em curso há 2 horas e 5 minutos'],
  [WEEK_AND_19_H, '7 d 19 h', '7 dias e 19 horas', 'Partida em curso há 7 dias e 19 horas'],
];

const DUTCH: readonly Row[] = [
  [1, '1 min', '1 minuut', 'Spel bezig sinds 1 minuut'],
  [125, '2 h 05', '2 uur en 5 minuten', 'Spel bezig sinds 2 uur en 5 minuten'],
  [WEEK_AND_19_H, '7 d 19 h', '7 dagen en 19 uur', 'Spel bezig sinds 7 dagen en 19 uur'],
];

/** The timer's sentence takes the genitive after « od »; the length alone takes the nominative. */
const POLISH: readonly Row[] = [
  [1, '1 min', '1 minuta', 'Partia trwa od 1 minuty'],
  [3, '3 min', '3 minuty', 'Partia trwa od 3 minut'],
  [125, '2 h 05', '2 godziny i 5 minut', 'Partia trwa od 2 godzin i 5 minut'],
  [DAY, '1 d 0 h', '1 dzień', 'Partia trwa od 1 dnia'],
  [WEEK_AND_19_H, '7 d 19 h', '7 dni i 19 godzin', 'Partia trwa od 7 dni i 19 godzin'],
];

const TABLES = [
  ['fr', fr, FRENCH],
  ['en', en, ENGLISH],
  ['de', de, GERMAN],
  ['es', es, SPANISH],
  ['it', itDict, ITALIAN],
  ['pt', pt, PORTUGUESE],
  ['nl', nl, DUTCH],
  ['pl', pl, POLISH],
] as const;

describe.each(TABLES)('%s durations', (_locale, tr, rows) => {
  it.each(rows)('writes %i minutes in the tier it belongs to', (minutes, written) => {
    expect(tr.common.duration(minutes)).toBe(written);
  });

  it.each(rows)('says %i minutes in words', (minutes, _written, spoken) => {
    expect(tr.common.durationA11y(minutes)).toBe(spoken);
  });

  it.each(rows)('tells the timer %i minutes in a sentence', (minutes, _written, _spoken, timer) => {
    expect(tr.game.elapsedA11y(minutes)).toBe(timer);
  });
});
