import type { ParticipantId } from '@/domain/game/ids';
import type { ScoreError } from '@/domain/game/scoring';
import { validateScore } from '@/domain/game/scoring';
import type { SheetBox } from '@/domain/game/sheetLines';
import { lineValueError, sheetBoxes, sheetTotal } from '@/domain/game/sheetLines';
import type { Participant, Rules, SheetEntries, SheetLine } from '@/domain/game/types';
import { parseScore } from '@/lib/parseNumber';

/** The text of each box typed in, by seat then box id. */
export type SheetTexts = Readonly<Record<ParticipantId, Readonly<Record<string, string>>>>;

/** A box whose text is no whole number, or whose value the line refuses. */
export interface RefusedBox {
  readonly participant: Participant;
  readonly box: SheetBox;
  readonly error: ScoreError;
}

/** A box with something typed in it. */
interface FilledBox {
  readonly box: SheetBox;
  /** Null when the text is no whole number. */
  readonly value: number | null;
  readonly error: ScoreError | null;
}

/** What the typed boxes make: the sheet to save, each seat's total once it has a box filled, and the first refused box. */
export interface SheetReading {
  readonly entries: SheetEntries;
  readonly totals: Readonly<Record<ParticipantId, number | null>>;
  readonly refused: RefusedBox | undefined;
  /** Every seat has a box filled, none is refused and every total can be a score. */
  readonly isReady: boolean;
}

/** The boxes of a saved sheet, as their fields show them. */
export function textsOfEntries(entries: SheetEntries): SheetTexts {
  return Object.fromEntries(
    Object.entries(entries).map(([seat, values]) => [seat, Object.fromEntries(Object.entries(values).map(([box, value]) => [box, String(value)]))])
  );
}

/** `texts` with 0 in the boxes `seats` left blank; a seat with nothing typed keeps its blanks, as it is still to enter. */
export function withBlanksAtZero(texts: SheetTexts, lines: readonly SheetLine[], seats: readonly ParticipantId[]): SheetTexts {
  const boxIds = sheetBoxes(lines).map(({ id }) => id);
  const filled = seats.flatMap((seat) => {
    const typed = texts[seat] ?? {};
    if (boxIds.every((id) => isBlank(typed[id]))) return [];

    return [[seat, Object.fromEntries(boxIds.map((id) => [id, isBlank(typed[id]) ? '0' : typed[id]]))] as const];
  });

  return { ...texts, ...Object.fromEntries(filled) };
}

/** Reads the typed boxes; an empty one counts 0 and is left out of the sheet, an unreadable one is refused. */
export function readSheet(
  texts: SheetTexts,
  lines: readonly SheetLine[],
  participants: readonly Participant[],
  rules: Pick<Rules, 'allowNegative'>
): SheetReading {
  const seats = participants.map((participant) => {
    const boxes = filledBoxes(texts[participant.id] ?? {}, lines, rules);
    const read = boxes.flatMap(({ box, value }) => (value === null ? [] : [[box.id, value] as const]));
    const values = Object.fromEntries(read);

    return { participant, boxes, values, total: read.length === 0 ? null : sheetTotal(lines, values) };
  });
  const [refused] = seats.flatMap(({ participant, boxes }) => boxes.flatMap(({ box, error }) => (error ? [{ participant, box, error }] : [])));
  const totals = Object.fromEntries(seats.map((seat) => [seat.participant.id, seat.total]));
  const isFull = Object.values(totals).every((total) => total !== null && validateScore(total, rules) === null);

  return {
    entries: Object.fromEntries(seats.map((seat) => [seat.participant.id, seat.values])),
    totals,
    refused,
    isReady: isFull && refused === undefined,
  };
}

/** The boxes of one seat with something typed in them, each read and checked. */
function filledBoxes(texts: Readonly<Record<string, string>>, lines: readonly SheetLine[], rules: Pick<Rules, 'allowNegative'>): FilledBox[] {
  return sheetBoxes(lines).flatMap((box) => {
    const text = texts[box.id] ?? '';
    if (isBlank(text)) return [];
    const value = parseScore(text);

    return [{ box, value, error: value === null ? 'notInteger' : lineValueError(value, box.line, rules) }];
  });
}

/** Whether a box holds nothing to read. */
function isBlank(text: string | undefined): boolean {
  return text === undefined || text.trim() === '';
}
