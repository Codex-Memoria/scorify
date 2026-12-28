import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { UnoSheetAction, UnoSheetState } from '@/features/round-entry/uno/utils/unoSheetReducer';
import { handOf, INITIAL_UNO_SHEET, unoSheetReducer } from '@/features/round-entry/uno/utils/unoSheetReducer';

const after = (...actions: UnoSheetAction[]): UnoSheetState => actions.reduce(unoSheetReducer, INITIAL_UNO_SHEET);

describe('unoSheetReducer', () => {
  const [ana, ben, cleo] = [toParticipantId('ana'), toParticipantId('ben'), toParticipantId('cleo')];

  it('keeps the hands entered when the winner changes', () => {
    const state = after(
      { type: 'pickOut', participantId: ana },
      { type: 'addCard', participantId: ben, card: 7 },
      { type: 'pickOut', participantId: cleo }
    );

    expect(state.outId).toBe('cleo');
    expect(handOf(state, ben)).toEqual([7]);
  });

  it('puts back the card at the place tapped, and only that one', () => {
    const state = after(
      { type: 'addCard', participantId: ben, card: 7 },
      { type: 'addCard', participantId: ben, card: 7 },
      { type: 'addCard', participantId: ben, card: 'skip' },
      { type: 'removeCard', participantId: ben, index: 1 }
    );

    expect(handOf(state, ben)).toEqual([7, 'skip']);
  });

  it('empties every hand when the deck turns to its other side', () => {
    const state = after({ type: 'addCard', participantId: ben, card: 7 }, { type: 'flipTo', side: 'dark' });

    expect(state.side).toBe('dark');
    expect(handOf(state, ben)).toEqual([]);
  });
});
