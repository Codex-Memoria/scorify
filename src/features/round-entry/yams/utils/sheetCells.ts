import type { Participant, YamsBox, YamsEntry } from '@/domain/game/types';
import type { SheetTotal } from '@/domain/rulesets/yams/yams';
import { isUpperBonusLost, UPPER_BONUS_THRESHOLD } from '@/domain/rulesets/yams/yams';
import type { Dict } from '@/i18n';

/** A player's column of the score sheet. */
export interface SheetColumn {
  readonly seat: Participant;
  readonly name: string;
  /** Boxes written in earlier turns. */
  readonly filled: ReadonlyMap<YamsBox, number>;
  /** This turn's box and points; 0 crosses the box out. */
  readonly entry: YamsEntry | undefined;
  /** The column's totals, this turn's box included. */
  readonly totals: SheetTotal;
}

/** What a box of a column holds: a value written earlier, this turn's pick, or nothing. */
export interface CellValue {
  readonly written: number | undefined;
  /** This turn's entry is in this box. */
  readonly isPicked: boolean;
  readonly value: number | null;
}

/** What a column's bonus depends on. */
type BonusColumn = Pick<SheetColumn, 'filled' | 'entry' | 'totals'>;

/** A player's bonus in words: its points once earned, 0 once lost, else the points the upper section still needs. */
export function bonusText(tr: Dict, { filled, entry, totals }: BonusColumn): string {
  if (totals.bonus) return `+${totals.bonus}`;
  if (isUpperBonusLost(filled, entry)) return '0';
  return tr.yams.bonusLeft(UPPER_BONUS_THRESHOLD - totals.upper);
}

/** The bonus on the whole sheet, short for a column: its points, a 0 once lost, a dash while still open. */
export function bonusMark({ filled, entry, totals }: BonusColumn): string {
  if (totals.bonus) return String(totals.bonus);
  return isUpperBonusLost(filled, entry) ? '0' : '–';
}

/** That bonus read aloud: a dash says nothing, so an open bonus reads as the points still needed. */
export function bonusSpoken(tr: Dict, column: BonusColumn): string {
  const mark = bonusMark(column);
  return mark === '–' ? bonusText(tr, column) : mark;
}

/** What `box` holds in a column with the boxes `filled` in earlier turns and this turn's `entry`. */
export function cellValueOf(filled: ReadonlyMap<YamsBox, number>, entry: YamsEntry | undefined, box: YamsBox): CellValue {
  const written = filled.get(box);
  const isPicked = entry?.box === box;
  const picked = isPicked ? entry.points : null;
  return { written, isPicked, value: written ?? picked ?? null };
}

/** What a screen reader says of a box: written, picked this turn, or free. */
export function cellState(tr: Dict, { written, isPicked, value }: CellValue): string {
  if (written !== undefined) return written === 0 ? tr.yams.crossedOut : tr.yams.cellWritten(written);
  if (!isPicked || value === null) return tr.yams.cellFree;
  return value === 0 ? tr.yams.cellCrossedNow : tr.yams.cellNow(value);
}

/** A box's text: its points, ✕ when crossed out, nothing while it is free. */
export function cellText({ value }: CellValue): string {
  if (value === null) return '';
  return value === 0 ? '✕' : String(value);
}
