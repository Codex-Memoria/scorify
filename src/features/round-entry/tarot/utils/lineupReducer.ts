import type { ParticipantId } from '@/domain/game/ids';
import type { TarotLineup } from '@/domain/rulesets/tarot/tarotLineup';

/** Who took and who was called, as the sheet's pills set them; the seat count comes from the game. */
export type LineupPick = Readonly<Omit<TarotLineup, 'seats'>>;

/** A pill pressed on a player's line, or the « called themselves » switch. */
export type LineupAction =
  | { readonly type: 'take'; readonly seatId: ParticipantId }
  | { readonly type: 'call'; readonly seatId: ParticipantId }
  | { readonly type: 'toggleSelfCalled' };

/** The starting line-up: nobody has taken. */
export const NO_PICK: LineupPick = { selfCalled: false };

/** The taker, called partner and self-call after `action`: they change together, so one press never leaves them at odds. */
export function lineupReducer(pick: LineupPick, action: LineupAction): LineupPick {
  switch (action.type) {
    case 'take':
      // A taker cannot be their own called partner unless they say so.
      return pick.calledId === action.seatId ? { ...withoutCalled(pick), takerId: action.seatId } : { ...pick, takerId: action.seatId };
    case 'call':
      return { ...pick, calledId: action.seatId, selfCalled: false };
    case 'toggleSelfCalled':
      return { ...pick, selfCalled: !pick.selfCalled };
  }
}

function withoutCalled({ calledId: _calledId, ...pick }: LineupPick): LineupPick {
  return pick;
}
