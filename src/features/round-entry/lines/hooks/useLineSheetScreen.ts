import { useRouter } from 'expo-router';
import { getCatalogGame } from '@/catalog/entries';
import type { ParticipantId } from '@/domain/game/ids';
import type { Game, SheetLine } from '@/domain/game/types';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useLineSheetTexts } from '@/features/round-entry/lines/hooks/useLineSheetTexts';
import { lineSheetVerdict } from '@/features/round-entry/lines/utils/lineSheetVerdict';
import type { SheetTexts } from '@/features/round-entry/lines/utils/lineSheet';
import { readSheet, withBlanksAtZero } from '@/features/round-entry/lines/utils/lineSheet';
import type { LineSheetSeat, SeatLine } from '@/features/round-entry/lines/utils/lineSheetRows';
import { lineSheetSeats, seatLines } from '@/features/round-entry/lines/utils/lineSheetRows';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { finalTotalsOf } from '@/features/round-entry/utils/finalScore';
import { lineRates } from '@/features/round-entry/utils/scoringReminder';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useI18n } from '@/i18n';
import { winDirection } from '@/utils/ruleLabels';

/** What the sheet by lines shows, and what its boxes and buttons do. */
export interface LineSheetView {
  readonly title: string;
  readonly validateLabel: string;
  readonly exits: SheetExits;
  /** The catalogue game being scored, undefined for one made by hand. */
  readonly catalogId: string | undefined;
  /** Who wins a game counted in points (winDirection). */
  readonly winText: string | undefined;
  /** Opens the full guide of the catalogue game `catalogId`. */
  readonly openGuide: (catalogId: string) => void;
  readonly sheetLines: readonly SheetLine[];
  readonly allowNegative: boolean;
  readonly seats: readonly LineSheetSeat[];
  readonly linesOf: (participantId: ParticipantId) => readonly SeatLine[];
  /** What the seat's boxes hold so far, by box id. */
  readonly valuesOf: (participantId: ParticipantId) => Readonly<Record<string, number>>;
  /** The seat of the refused box, which another seat's page does not show. */
  readonly refusedSeat: ParticipantId | undefined;
  readonly verdict: DealVerdictView;
  readonly ready: boolean;
  readonly saving: boolean;
  readonly type: (participantId: ParticipantId, boxId: string, text: string) => void;
  /** Shows 0 in the boxes the seat left blank, once its page is done. */
  readonly finishSeat: (participantId: ParticipantId) => void;
  readonly validate: () => void;
}

/** The end-of-game sheet by lines of the route's game, entered or corrected (decision 0042). */
export function useLineSheetScreen(game: Readonly<Game>): LineSheetView | UnavailableSheetView {
  const { tr, locale } = useI18n();
  const router = useRouter();
  const sheet = useCalculatorSheet('final');
  const name = useParticipantName();
  const { sheetLines = [], allowNegative } = game.rulesSnapshot;
  const { participants } = game;
  const saved = sheet.editIndex === undefined ? undefined : game.rounds[sheet.editIndex - 1]?.sheet;
  const participantIds = participants.map((p) => p.id);
  const { texts, latest, type, change, forget } = useLineSheetTexts({ gameId: game.id, participantIds, saved });
  if (!sheet.game) return sheet.unavailableView;

  const read = (boxes: SheetTexts) => readSheet(boxes, sheetLines, participants, game.rulesSnapshot);
  const reading = read(texts);
  const totals = finalTotalsOf(game.rulesSnapshot, participants, reading.totals);
  const seats = lineSheetSeats(name, totals);
  const rates = lineRates(tr, locale, getCatalogGame(game.catalogId));
  const editing = sheet.editIndex !== undefined;

  return {
    title: editing ? tr.finalScore.editTitle : tr.finalScore.title,
    validateLabel: editing ? tr.finalScore.saveEdit : tr.finalScore.validate,
    exits: sheet.exits,
    catalogId: game.catalogId,
    winText: winDirection(tr, game.rulesSnapshot),
    openGuide: (catalogId) => router.push({ pathname: '/games/guide', params: { catalogId, rulesOnly: '1' } }),
    sheetLines,
    allowNegative,
    seats,
    linesOf: (participantId) => seatLines(tr, sheetLines, participantId, { catalogId: game.catalogId, texts, refused: reading.refused, rates }),
    valuesOf: (participantId) => reading.entries[participantId] ?? {},
    refusedSeat: reading.refused?.participant.id,
    verdict: lineSheetVerdict(tr, name, totals, reading.refused),
    ready: reading.isReady,
    saving: sheet.saving,
    type,
    finishSeat: (participantId) => change((typed) => withBlanksAtZero(typed, sheetLines, [participantId])),
    validate: () => {
      const pressed = latest();
      if (read(pressed).isReady) sheet.submitSheet(read(withBlanksAtZero(pressed, sheetLines, participantIds)).entries, forget);
    },
  };
}
