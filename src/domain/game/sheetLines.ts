import type { Rules, SheetLine } from './types';
import type { ScoreError } from './scoring';
import { validateScore } from './scoring';

/** The lines the dictionaries name: a catalogue line's id is one of these (decision 0042). */
export const SHEET_LINE_KEYS = [
  'animals',
  'awards',
  'bears',
  'birds',
  'bisHouses',
  'blackCards',
  'blueCards',
  'blueRow',
  'bonusCards',
  'buildings',
  'cachedFood',
  'cards',
  'centredCastle',
  'cities',
  'cityPlans',
  'civic',
  'coins',
  'commercial',
  'curseCards',
  'divinities',
  'duchyCards',
  'eggs',
  'elk',
  'estateCards',
  'estates',
  'events',
  'fields',
  'forests',
  'foxes',
  'fullKingdom',
  'grandTemples',
  'greenCards',
  'greenRow',
  'greeneries',
  'guilds',
  'hawks',
  'journey',
  'keys',
  'lakes',
  'meadows',
  'milestones',
  'military',
  'mines',
  'mountains',
  'natureTokens',
  'nobles',
  'otherVictoryCards',
  'parks',
  'penalties',
  'permitRefusals',
  'pointTokens',
  'pools',
  'prairies',
  'progressTokens',
  'prosperity',
  'provinceCards',
  'redCards',
  'redRow',
  'rivers',
  'roundGoals',
  'salmon',
  'sanctuaries',
  'science',
  'senate',
  'swamps',
  'tableauCards',
  'tempAgencies',
  'terraformRating',
  'treasury',
  'trees',
  'tuckedCards',
  'water',
  'wetlands',
  'wheatFields',
  'whispers',
  'whiteCards',
  'wonder',
  'wonders',
  'woods',
  'yellowRow',
] as const;

/** The id of a line the dictionaries name. */
export type SheetLineKey = (typeof SHEET_LINE_KEYS)[number];

/** The most boxes a sheet holds, over all its lines, which keeps it fillable on a phone and a stored game bounded. */
export const MAX_SHEET_BOXES = 20;

/** One box to type in, and the line it belongs to. */
export interface SheetBox {
  /** The line's own id for its first box, which a line of a single box keeps as it was stored; then `id#2`, `id#3`… */
  readonly id: string;
  readonly line: SheetLine;
  /** Its place among the boxes of the line, from 1. */
  readonly rank: number;
}

const KEYS: ReadonlySet<string> = new Set(SHEET_LINE_KEYS);

/** The dictionary lines worth less than nothing at times: 7 Wonders' defeats, Terraforming Mars' cards with negative points. */
const NEGATIVE_KEYS: ReadonlySet<string> = new Set<SheetLineKey>(['cards', 'military']);

/** Whether the dictionaries name the line `id`. */
export function isSheetLineKey(id: string): id is SheetLineKey {
  return KEYS.has(id);
}

/**
 * Whether `line` takes negative numbers: an added line of a game that counts them, when the user named it or its points can go
 * below zero. The game's own setting is not enough: Qwixx counts negatives for its total, and none of its rows has any.
 */
export function canBeNegative({ id, name, subtracts }: Readonly<SheetLine>, rules: Pick<Rules, 'allowNegative'>): boolean {
  if (!rules.allowNegative || subtracts) return false;

  return name !== undefined || !isSheetLineKey(id) || NEGATIVE_KEYS.has(id);
}

/** Why `line` refuses `value`, null when it takes it: a whole number, negative only where the line can be. */
export function lineValueError(value: number, line: SheetLine, rules: Pick<Rules, 'allowNegative'>): ScoreError | null {
  return validateScore(value, { allowNegative: canBeNegative(line, rules) });
}

/** Every box of `lines`, in the order they are filled. */
export function sheetBoxes(lines: readonly SheetLine[]): SheetBox[] {
  return lines.flatMap((line) =>
    Array.from({ length: line.boxes ?? 1 }, (_, i) => ({ id: i === 0 ? line.id : `${line.id}#${i + 1}`, line, rank: i + 1 }))
  );
}

/** What the typed values of one seat add up to on `lines`; an empty box counts 0. */
export function sheetTotal(lines: readonly SheetLine[], values: Readonly<Record<string, number>>): number {
  return sheetBoxes(lines).reduce((total, { id, line }) => {
    const points = (values[id] ?? 0) * (line.pointsEach ?? 1);

    return line.subtracts ? total - points : total + points;
  }, 0);
}
