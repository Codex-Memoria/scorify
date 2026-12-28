import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import type { ParticipantId } from '@/domain/game/ids';
import type { LineSheetSeat } from '@/features/round-entry/lines/utils/lineSheetRows';
import { openingSeat, seatToEnterAfter } from '@/features/round-entry/lines/utils/seatPages';

/** The seat shown, the next one left to enter, how one is shown, and the scroll view it brings back to its top. */
export interface SeatPages {
  readonly current: LineSheetSeat | undefined;
  readonly next: LineSheetSeat | undefined;
  readonly select: (id: ParticipantId) => void;
  readonly scroller: RefObject<ScrollViewInstance | null>;
}

/** The sheet filled seat by seat: which seat's page is shown. */
export function useSeatPages(seats: readonly LineSheetSeat[]): SeatPages {
  const scroller = useRef<ScrollViewInstance>(null);
  const [shown, setShown] = useState(() => openingSeat(seats)?.participant.id);
  const current = seats.find((seat) => seat.participant.id === shown) ?? seats[0];

  return {
    current,
    next: current && seatToEnterAfter(seats, current.participant.id),
    select: (id) => {
      setShown(id);
      scroller.current?.scrollTo({ y: 0, animated: false });
    },
    scroller,
  };
}
