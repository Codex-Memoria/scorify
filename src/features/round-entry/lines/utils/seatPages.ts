import type { ParticipantId } from '@/domain/game/ids';
import type { LineSheetSeat } from '@/features/round-entry/lines/utils/lineSheetRows';
import { seatAfter } from '@/features/round-entry/utils/seatOrder';

/** The seat a sheet filled seat by seat opens on: the first with nothing typed, else the first. */
export function openingSeat(seats: readonly LineSheetSeat[]): LineSheetSeat | undefined {
  return seats.find((seat) => !seat.standing) ?? seats[0];
}

/** The next seat with nothing typed after `current`, going round the table; none once every other seat has something. */
export function seatToEnterAfter(seats: readonly LineSheetSeat[], current: ParticipantId): LineSheetSeat | undefined {
  const at = seats.findIndex((seat) => seat.participant.id === current);

  return seatAfter(seats, at, (seat) => !seat.standing);
}
