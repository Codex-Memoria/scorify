import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { seatOf } from '@/domain/game/seats';
import type { Game, Participant } from '@/domain/game/types';
import type { FinishOrder } from '@/domain/rulesets/finishOrder/finishOrder';
import {
  finishOrderScores,
  isOrderComplete,
  placeOfGroup,
  placeSeat,
  seatsStillPlaying,
  unplaceSeat,
} from '@/domain/rulesets/finishOrder/finishOrder';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useServices } from '@/hooks/useServices';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useFinishOrderDraft } from '@/features/round-entry/finishOrder/hooks/useFinishOrderDraft';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { formatList } from '@/lib/format';
import { announce } from '@/ui/feedback/useAnnounce';
import { seatWordingOf } from '@/utils/seatWording';

/** What the finish order sheet shows and what its controls do. */
export interface FinishOrderSheet {
  /** Where the sheet's cancel link goes. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  /** The seats placed, in finishing order. */
  readonly placed: readonly PlacedSeat[];
  /** The seats still in play, in table order. */
  readonly waiting: readonly WaitingSeat[];
  /** The choice to tie the next seat with the last placed; none until a seat is placed and another is left. */
  readonly tie: TieChoice | undefined;
  readonly validateLabel: string;
  /** What the main button waits for, while a seat is not placed. */
  readonly validateReason: string | undefined;
  readonly validate: () => void;
}

/** A seat placed, with its place and the way to take it back. */
export interface PlacedSeat {
  readonly seat: Participant;
  readonly name: string;
  /** « 1er », « 2e »: shared by the seats tied. */
  readonly ordinal: string;
  /** The place and the name, as a screen reader says the row. */
  readonly a11yLabel: string;
  readonly removeLabel: string;
  readonly remove: () => void;
}

/** A seat still in play, to tap when it finishes. */
export interface WaitingSeat {
  readonly seat: Participant;
  readonly name: string;
  readonly a11yLabel: string;
  readonly place: () => void;
}

/** « Ex aequo · Alice »: whether the next seat tapped takes the place of the last placed. */
export interface TieChoice {
  readonly label: string;
  readonly isOn: boolean;
  readonly toggle: () => void;
}

/** What the seats are drawn from, and what tapping one does. */
interface SeatsInput {
  readonly tr: Dict;
  readonly game: Game;
  readonly order: FinishOrder;
  readonly name: NameOf;
  readonly onPlace: (seat: ParticipantId) => void;
  readonly onRemove: (seat: ParticipantId) => void;
}

/** The finish order sheet of the route's game: seats tapped in finishing order, the ties, and the save that ends the game or corrects its order. */
export function useFinishOrderSheetScreen(): FinishOrderSheet | UnavailableSheetView {
  const tr = useT();
  const { device } = useServices();
  const name = useParticipantName();
  const { game, editIndex, submit, saving, exits, unavailableView } = useCalculatorSheet('finishOrder', {
    backLabel: tr.finishOrder.backToOrder,
    failure: tr.finishOrder.saveFailed,
  });
  const { order, latest, change, clear } = useFinishOrderDraft(game, editIndex);
  const tied = useLatestState(() => false);
  if (!game) return unavailableView;

  const ids = game.participants.map((p) => p.id);
  const missingIn = (placed: FinishOrder): string | undefined =>
    isOrderComplete(ids, placed) ? undefined : tr.finishOrder.remaining(seatWordingOf(tr, game)(seatsStillPlaying(ids, placed).length));
  const reason = missingIn(order);
  const place = (seat: ParticipantId): void => {
    const next = change((placed) => placeSeat(placed, seat, tied.latest()));
    tied.set(false);
    device.haptics.selection();
    // The seat just placed is in the last group, tied or not.
    announce(`${name(seatOf(game, seat))}, ${tr.format.ordinal(placeOfGroup(next, next.length - 1))}`);
  };
  const remove = (seat: ParticipantId): void => {
    change((placed) => unplaceSeat(placed, seat));
    // The tie was armed for the seat just taken back; left on, it would tie the next seat with another group.
    tied.set(false);
    announce(tr.finishOrder.backInPlay(name(seatOf(game, seat))));
  };
  const last = order.at(-1);
  return {
    exits,
    title: tr.finishOrder.title,
    saving,
    ...seatsOf({ tr, game, order, name, onPlace: place, onRemove: remove }),
    tie:
      last && reason !== undefined
        ? tieOf(tr, { names: last.map((id) => name(seatOf(game, id))), isOn: tied.drawn, toggle: () => tied.set(!tied.latest()) })
        : undefined,
    validateLabel: editIndex === undefined ? tr.round.validateAndEnd : tr.finishOrder.saveEdit,
    validateReason: reason,
    validate: () => {
      const pressed = latest();
      const missing = missingIn(pressed);
      if (missing !== undefined) announce(missing);
      else submit(finishOrderScores(ids, pressed), editIndex === undefined ? {} : { replaceIndex: editIndex }, clear);
    },
  };
}

/** The tie choice naming the seats it would tie the next one with. */
function tieOf(tr: Dict, { names, isOn, toggle }: Readonly<{ names: readonly string[]; isOn: boolean; toggle: () => void }>): TieChoice {
  return { label: tr.finishOrder.tieWith(formatList([...names], tr.round.and)), isOn, toggle };
}

function seatsOf({ tr, game, order, name, onPlace, onRemove }: Readonly<SeatsInput>): Pick<FinishOrderSheet, 'placed' | 'waiting'> {
  const placed = order.flatMap((group, index) =>
    group.map((id): PlacedSeat => {
      const seat = seatOf(game, id);
      const ordinal = tr.format.ordinal(placeOfGroup(order, index));
      return {
        seat,
        name: name(seat),
        ordinal,
        a11yLabel: `${ordinal}, ${name(seat)}`,
        removeLabel: tr.finishOrder.removeA11y(name(seat)),
        remove: () => onRemove(id),
      };
    })
  );
  const ids = game.participants.map((p) => p.id);
  const waiting = seatsStillPlaying(ids, order).map((id): WaitingSeat => {
    const seat = seatOf(game, id);
    return { seat, name: name(seat), a11yLabel: tr.finishOrder.placeA11y(name(seat)), place: () => onPlace(id) };
  });
  return { placed, waiting };
}
