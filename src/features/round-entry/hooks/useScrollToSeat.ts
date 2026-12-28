import { useRef } from 'react';
import type { RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';
import type { ParticipantId } from '@/domain/game/ids';

/** What the hook reads of a layout event: where the view starts down its parent. */
export interface LayoutYEvent {
  readonly nativeEvent: { readonly layout: { readonly y: number } };
}

/** What a sheet wires to its scroll view, the column of its seats and each seat to scroll one into view. */
export interface SeatScroll {
  readonly ref: RefObject<ScrollViewInstance | null>;
  /** For the column holding the seats: where it starts in the scrolled content. */
  readonly onColumnLayout: (event: LayoutYEvent) => void;
  /** For a seat's wrapper: where it starts in its column. */
  readonly onSeatLayout: (id: ParticipantId, event: LayoutYEvent) => void;
  /** Brings the seat to the top of the sheet, leaving the keyboard and the focus where they are. */
  readonly scrollTo: (id: ParticipantId) => void;
}

/**
 * Wires a sheet's scroll view to its seats so `scrollTo(id)` brings one into view: the scroll view reports nothing about its children,
 * so the sheet reports each layout.
 */
export function useScrollToSeat(): SeatScroll {
  const ref = useRef<ScrollViewInstance>(null);
  const columnTop = useRef(0);
  const seatTops = useRef(new Map<ParticipantId, number>());
  return {
    ref,
    onColumnLayout: (event) => {
      columnTop.current = event.nativeEvent.layout.y;
    },
    onSeatLayout: (id, event) => {
      seatTops.current.set(id, event.nativeEvent.layout.y);
    },
    scrollTo: (id) => {
      const top = seatTops.current.get(id);
      if (top !== undefined) ref.current?.scrollTo({ y: columnTop.current + top, animated: true });
    },
  };
}
