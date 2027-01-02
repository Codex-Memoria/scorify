import type { ParticipantId } from '@/domain/game/ids';
import type { Game, YamsEntry } from '@/domain/game/types';
import type { NameOf } from '@/domain/game/participants';
import { extraYamsTotal, filledBoxes, YAMS_BOXES } from '@/domain/rulesets/yams/yams';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { TabbedSeat } from '@/features/round-entry/components/SeatTabs';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { YamsPages } from '@/features/round-entry/yams/hooks/useYamsPages';
import { useYamsPages } from '@/features/round-entry/yams/hooks/useYamsPages';
import type { SheetColumn } from '@/features/round-entry/yams/utils/sheetCells';
import type { YamsPlayer } from '@/features/round-entry/yams/utils/yamsPlayer';
import {
  enteredOf,
  entryAnnouncement,
  isTurnEntered,
  playerOf,
  playerToEnterAfter,
  tabOf,
  turnPoints,
} from '@/features/round-entry/yams/utils/yamsPlayer';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';

type Entries = Readonly<Record<ParticipantId, YamsEntry | undefined>>;

/** What the Yams turn shows and what its controls do. */
export interface YamsSheet extends Omit<YamsPages, 'shownId' | 'closeBox'> {
  readonly cancel: () => void;
  readonly title: string;
  readonly saving: boolean;
  readonly seats: readonly TabbedSeat[];
  /** The player whose page is shown, none once every sheet is full. */
  readonly current: YamsPlayer | undefined;
  /** The next player with this turn still to enter. */
  readonly next: YamsPlayer | undefined;
  /** The players' columns of the whole sheet, in table order. */
  readonly columns: readonly SheetColumn[];
  /** Counts the players entered until all of them are. */
  readonly validateLabel: string;
  readonly canValidate: boolean;
  /** Writes the open box for the current player. */
  readonly pickPoints: (points: number) => void;
  /** Crosses the open box out, or takes the cross back. */
  readonly toggleCross: () => void;
  /** Says that the dice made one more Yams, or takes it back. */
  readonly toggleExtraYams: () => void;
  readonly validate: () => void;
}

/** The Yams turn, entered player by player: each one's box and points, the turn's scores out. */
export function useYamsSheetScreen(): YamsSheet | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('yams');
  const name = useParticipantName();
  const { drawn: entries, latest, set } = useLatestState<Entries>(() => ({}));
  const { shownId, closeBox, ...pages } = useYamsPages();
  if (!game) return unavailableView;

  const players = playersOf(game, name, entries);
  const playing = players.filter((p) => !p.isFull);
  const current = playing.find((p) => p.seat.id === shownId) ?? playing[0];
  const entered = enteredOf(playing);
  const isReady = isTurnEntered(players);
  const write = (player: YamsPlayer, entry: YamsEntry | undefined): void => {
    set({ ...latest(), [player.seat.id]: entry });
    closeBox();
    if (entry) announce(entryAnnouncement(tr, player.filled, entry));
  };
  return {
    ...pages,
    cancel: exits.cancel,
    title: tr.yams.titleOf(game.rounds.length + 1, YAMS_BOXES.length),
    saving,
    seats: players.map((p) => tabOf(tr, p)),
    current,
    next: current && playerToEnterAfter(players, current.seat.id),
    columns: players,
    validateLabel: isReady ? tr.yams.validate : tr.yams.validateCount(entered.size, playing.length),
    canValidate: isReady,
    pickPoints: (points) => {
      if (current && pages.openBox) write(current, { ...latest()[current.seat.id], box: pages.openBox, points });
    },
    toggleCross: () => {
      if (!current || !pages.openBox) return;
      const entry = latest()[current.seat.id];
      const isCrossed = entry?.box === pages.openBox && entry.points === 0;
      write(current, isCrossed ? undefined : { ...entry, box: pages.openBox, points: 0 });
    },
    toggleExtraYams: () => {
      const entry = current && latest()[current.seat.id];
      if (entry) set({ ...latest(), [current.seat.id]: { ...entry, isExtraYams: !entry.isExtraYams } });
    },
    validate: () => {
      // The turn as it stands at the press, which can come before the last points are drawn.
      const pressed = playersOf(game, name, latest());
      if (!isTurnEntered(pressed)) return;
      submit(Object.fromEntries(pressed.map((p) => [p.seat.id, turnPoints(p)])), { yams: Object.fromEntries(enteredOf(pressed)) });
    },
  };
}

function playersOf(game: Game, name: NameOf, entries: Entries): YamsPlayer[] {
  return game.participants.map((seat) =>
    playerOf({
      seat,
      name: name(seat),
      filled: filledBoxes(game.rounds, seat.id),
      entry: entries[seat.id],
      extraYams: extraYamsTotal(game.rounds, seat.id),
    })
  );
}
