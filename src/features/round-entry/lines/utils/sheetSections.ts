import { cascadia } from '@/catalog/games/cascadia.game';
import { harmonies } from '@/catalog/games/harmonies.game';
import { boxName } from '@/catalog/guides';
import { sheetBoxes, sheetTotal } from '@/domain/game/sheetLines';
import type { SheetLine } from '@/domain/game/types';
import type { SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import type { Dict } from '@/i18n';
import type { Locale } from '@/lib/format';

/** What lines counted together are called, and what they add up to: null until a box of theirs is filled. */
export interface Subtotal {
  readonly name: string;
  readonly total: number | null;
}

/** Lines one under the other, and their subtotal where the game's own pad has one. */
export interface SheetBlock {
  readonly lines: readonly SeatLine[];
  readonly subtotal?: Subtotal;
}

/** Blocks the game's own pad sets side by side, which the sheet does where the text leaves the room. */
export interface SheetSection {
  readonly title?: string;
  /** What each box of its lines holds, over them, where they have several. */
  readonly boxHeadings?: readonly string[];
  readonly blocks: readonly SheetBlock[];
  readonly subtotal?: Subtotal;
}

/** A seat's lines, and the values of its filled boxes by box id. */
export interface SeatValues {
  readonly lines: readonly SeatLine[];
  readonly values: Readonly<Record<string, number>>;
}

const LANDSCAPE_COUNT = 5;
const ANIMAL_COUNT = 5;
const HABITAT_COUNT = 5;

/** What a pad's places depend on: the lines, their boxes, and that each is added. */
const shapeOf = (lines: readonly SheetLine[]): string => lines.map(({ id, boxes = 1, subtracts = false }) => `${id}/${boxes}/${subtracts}`).join();

const HARMONIES = harmonies.rules.sheetLines ?? [];
const CRESCENDO = harmonies.expansions?.[0];
const HARMONIES_SHAPES: ReadonlySet<string> = new Set([shapeOf(HARMONIES), shapeOf([...HARMONIES, ...(CRESCENDO?.lines ?? [])])]);

const CASCADIA_SHAPE = shapeOf(cascadia.rules.sheetLines ?? []);

/** The sections of a seat's page: those of the game's own pad, or a single one for a sheet the player recomposed or saved before its boxes. */
export function sheetSections(tr: Dict, locale: Locale, seat: SeatValues): SheetSection[] {
  const shape = shapeOf(seat.lines.map(({ line }) => line));
  if (HARMONIES_SHAPES.has(shape)) return harmoniesSections(tr, locale, seat);
  if (shape === CASCADIA_SHAPE) return cascadiaSections(tr, seat);

  return [{ blocks: [{ lines: seat.lines }] }];
}

function harmoniesSections(tr: Dict, locale: Locale, { lines, values }: SeatValues): SheetSection[] {
  const landscapes = lines.slice(0, LANDSCAPE_COUNT);
  const animals = lines.slice(LANDSCAPE_COUNT, HARMONIES.length);
  const added = lines.slice(HARMONIES.length);
  const base: SheetSection = {
    blocks: [
      { lines: landscapes, subtotal: { name: tr.finalScore.landscapes, total: totalOf(landscapes, values) } },
      { lines: animals, subtotal: { name: tr.sheetLines.animals, total: totalOf(animals, values) } },
    ],
  };
  if (!CRESCENDO || added.length === 0) return [base];
  const name = boxName(CRESCENDO.name, locale);

  return [base, { title: name, blocks: added.map((line) => ({ lines: [line] })), subtotal: { name, total: totalOf(added, values) } }];
}

function cascadiaSections(tr: Dict, { lines, values }: SeatValues): SheetSection[] {
  const animals = lines.slice(0, ANIMAL_COUNT);
  const habitats = lines.slice(ANIMAL_COUNT, ANIMAL_COUNT + HABITAT_COUNT);

  return [
    { blocks: [{ lines: animals }], subtotal: { name: tr.sheetLines.animals, total: totalOf(animals, values) } },
    {
      boxHeadings: [tr.finalScore.boxSize, tr.finalScore.boxBonus],
      blocks: [{ lines: habitats }],
      subtotal: { name: tr.finalScore.habitats, total: totalOf(habitats, values) },
    },
    { blocks: [{ lines: lines.slice(ANIMAL_COUNT + HABITAT_COUNT) }] },
  ];
}

function totalOf(lines: readonly SeatLine[], values: SeatValues['values']): number | null {
  const sheetLines = lines.map(({ line }) => line);
  const isFilled = sheetBoxes(sheetLines).some(({ id }) => values[id] !== undefined);

  return isFilled ? sheetTotal(sheetLines, values) : null;
}
