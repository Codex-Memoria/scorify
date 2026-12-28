import type { SheetLineKey } from '@/domain/game/sheetLines';
import type { Locale } from '@/lib/format';

/** A short text in every language, written beside the figure it explains so that the figure is written once. */
export type ReminderText = Readonly<Record<Locale, string>>;

/** What earns `points`. */
export interface ReminderFact {
  readonly when: ReminderText;
  readonly points: number;
  /** The numbers of players it holds for, every one unless given. */
  readonly players?: { readonly min: number; readonly max?: number };
}

/** The points of a line, in our own words and with the figures of the publisher's booklet. */
export interface ReminderEntry {
  /** The line, or the neighbouring lines counted alike. */
  readonly lines: readonly SheetLineKey[];
  /** Which side of the board it holds for, where the sides count differently. */
  readonly side?: ReminderText;
  /** The points of 1, 2, 3… of a unit, such as a tree's height. */
  readonly scale?: { readonly unit: ReminderText; readonly points: readonly number[] };
  readonly facts?: readonly ReminderFact[];
  /** Its one fact goes under the line's name on the sheet, where one could type how many instead of their points. */
  readonly isRate?: boolean;
  readonly note?: ReminderText;
}
