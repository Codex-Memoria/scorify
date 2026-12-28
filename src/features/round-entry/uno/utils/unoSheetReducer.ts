import type { ParticipantId } from '@/domain/game/ids';
import type { FlipSide, UnoCard } from '@/domain/rulesets/uno/uno';

/** What the Uno sheet holds while the round is entered. */
export interface UnoSheetState {
  /** The player who went out this round. */
  readonly outId?: ParticipantId;
  /** Cards left in each hand, by participant id, so they survive a change of who went out. */
  readonly hands: Readonly<Record<ParticipantId, readonly UnoCard[]>>;
  /** The Uno Flip side in play; plain Uno stays on the light side. */
  readonly side: FlipSide;
}

/** What the Uno sheet's controls do to its state. */
export type UnoSheetAction =
  | { readonly type: 'pickOut'; readonly participantId: ParticipantId }
  | { readonly type: 'addCard'; readonly participantId: ParticipantId; readonly card: UnoCard }
  | { readonly type: 'removeCard'; readonly participantId: ParticipantId; readonly index: number }
  | { readonly type: 'flipTo'; readonly side: FlipSide };

/** A sheet with nobody out, every hand empty, on the light side. */
export const INITIAL_UNO_SHEET: UnoSheetState = { hands: {}, side: 'light' };

/** The Uno sheet after one of its controls is used. */
export function unoSheetReducer(state: UnoSheetState, action: UnoSheetAction): UnoSheetState {
  switch (action.type) {
    case 'pickOut':
      return { ...state, outId: action.participantId };
    case 'addCard':
      return withHand(state, action.participantId, [...handOf(state, action.participantId), action.card]);
    case 'removeCard':
      return withHand(
        state,
        action.participantId,
        handOf(state, action.participantId).filter((_, i) => i !== action.index)
      );
    case 'flipTo':
      // Cards are counted on the side in play, so turning the deck empties the hands already entered.
      return { ...state, side: action.side, hands: {} };
  }
}

/** The cards entered for the player's hand. */
export function handOf(state: UnoSheetState, participantId: ParticipantId): readonly UnoCard[] {
  return state.hands[participantId] ?? [];
}

function withHand(state: UnoSheetState, participantId: ParticipantId, hand: readonly UnoCard[]): UnoSheetState {
  return { ...state, hands: { ...state.hands, [participantId]: hand } };
}
