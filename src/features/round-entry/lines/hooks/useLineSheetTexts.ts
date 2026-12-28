import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { SheetEntries } from '@/domain/game/types';
import type { SheetTexts } from '@/features/round-entry/lines/utils/lineSheet';
import { textsOfEntries } from '@/features/round-entry/lines/utils/lineSheet';
import { useLatestState } from '@/hooks/useLatestState';
import { useServices } from '@/hooks/useServices';

/** The typed boxes, how one is typed, how they are all changed, and forgetting them once saved. */
export interface LineSheetTexts {
  readonly texts: SheetTexts;
  /** The boxes at the moment of a press, which can come before the last one typed is drawn. */
  readonly latest: () => SheetTexts;
  readonly type: (participantId: ParticipantId, boxId: string, text: string) => void;
  /** Changes the boxes from what they hold at the moment of the press, the last box typed included. */
  readonly change: (next: (texts: SheetTexts) => SheetTexts) => void;
  readonly forget: () => void;
}

/** What the boxes start from: the game they are kept for, its seats, and the saved sheet a correction reopens. */
export interface LineSheetSource {
  readonly gameId: GameId;
  readonly participantIds: readonly ParticipantId[];
  /** The sheet of the round being corrected, none while the sheet is entered. */
  readonly saved: SheetEntries | undefined;
}

/** The end-of-game sheet's typed boxes, kept at every keystroke so closing the sheet loses nothing. */
export function useLineSheetTexts({ gameId, participantIds, saved }: Readonly<LineSheetSource>): LineSheetTexts {
  const { sheetDrafts } = useServices();
  const editing = saved !== undefined;
  const { drawn, latest, set } = useLatestState<SheetTexts>(
    () => sheetDrafts.load(gameId, participantIds, editing)?.texts ?? textsOfEntries(saved ?? {})
  );
  const change = (next: (texts: SheetTexts) => SheetTexts) => {
    const texts = next(latest());
    set(texts);
    sheetDrafts.save(gameId, { editing, texts });
  };

  return {
    texts: drawn,
    latest,
    type: (participantId, boxId, text) => change((texts) => ({ ...texts, [participantId]: { ...texts[participantId], [boxId]: text } })),
    change,
    forget: () => sheetDrafts.clear(gameId),
  };
}
