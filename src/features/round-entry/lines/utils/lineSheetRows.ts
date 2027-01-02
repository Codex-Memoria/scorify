import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { sheetBoxes } from '@/domain/game/sheetLines';
import type { Participant, SheetLine } from '@/domain/game/types';
import { fixedPointsOf } from '@/features/round-entry/lines/utils/fixedPoints';
import { linePiece } from '@/features/round-entry/lines/utils/linePieces';
import type { RefusedBox, SheetTexts } from '@/features/round-entry/lines/utils/lineSheet';
import type { FinalTotals } from '@/features/round-entry/utils/finalScore';
import type { Dict } from '@/i18n';
import { isPresent } from '@/lib/list';
import type { PieceArt } from '@/ui/icons/pieces/piece';
import { countNote, sheetBoxName, sheetLineName } from '@/utils/sheetLineName';

/** A seat on the sheet by lines. */
export interface LineSheetSeat {
  readonly participant: Participant;
  readonly name: string;
  /** Null until a box of theirs is filled. */
  readonly standing: { readonly total: number } | null;
}

/** A box as one seat fills it: what it is called and what is typed in it. */
export interface SeatBox {
  readonly id: string;
  readonly name: string;
  readonly text: string;
  readonly isRefused: boolean;
}

/** A line as one seat fills it: its name, its piece, what its points are, and its boxes. */
export interface SeatLine {
  readonly line: SheetLine;
  readonly name: string;
  readonly piece: PieceArt;
  /** What one of its things is worth or what its count is multiplied by, and that its points come off the total. */
  readonly note: string | undefined;
  readonly boxes: readonly SeatBox[];
}

/** Every seat with its total so far. */
export function lineSheetSeats(name: NameOf, { participants, values }: FinalTotals): LineSheetSeat[] {
  return participants.map((participant) => {
    const total = values[participant.id];

    return { participant, name: name(participant), standing: isPresent(total) ? { total } : null };
  });
}

/** The boxes of `lines` typed in, in order: the return key goes from one to the next, past the ticked ones. */
export function typedBoxIds(lines: readonly SeatLine[]): string[] {
  return lines.filter(({ line }) => fixedPointsOf(line) === undefined).flatMap(({ boxes }) => boxes.map(({ id }) => id));
}

/** The lines of one seat, in the sheet's order. */
export function seatLines(
  tr: Dict,
  lines: readonly SheetLine[],
  participantId: ParticipantId,
  {
    catalogId,
    texts,
    refused,
    rates,
  }: Readonly<{
    catalogId: string | undefined;
    texts: SheetTexts;
    refused: RefusedBox | undefined;
    rates: ReadonlyMap<string, string>;
  }>
): SeatLine[] {
  return lines.map((line) => ({
    line,
    name: sheetLineName(tr, line),
    piece: linePiece(line.id, catalogId),
    note: lineNote(tr, line, rates),
    boxes: sheetBoxes([line]).map((box) => ({
      id: box.id,
      name: sheetBoxName(tr, box),
      text: texts[participantId]?.[box.id] ?? '',
      isRefused: refused?.box.id === box.id && refused.participant.id === participantId,
    })),
  }));
}

/** A line the player renamed keeps no rate: it may count something else. */
function lineNote(tr: Dict, line: Readonly<SheetLine>, rates: ReadonlyMap<string, string>): string | undefined {
  const rate = line.name === undefined ? rates.get(line.id) : undefined;
  const parts = [rate, countNote(tr, line), line.subtracts ? tr.finalScore.subtracted : undefined].filter(isPresent);

  return parts.length > 0 ? parts.join(', ') : undefined;
}
