import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { SkyjoSheetAction, SkyjoSheetState } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';
import { entryTotal, gridOf, INITIAL_SKYJO_SHEET, modeOf, skyjoSheetReducer } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';

const after = (...actions: SkyjoSheetAction[]): SkyjoSheetState => actions.reduce(skyjoSheetReducer, INITIAL_SKYJO_SHEET);

describe('skyjoSheetReducer', () => {
  const ana = toParticipantId('ana');

  it('unpicks the finisher tapped again', () => {
    const state = after({ type: 'toggleFinisher', participantId: ana }, { type: 'toggleFinisher', participantId: ana });

    expect(state.finisherId).toBeUndefined();
  });

  it('closes the keypad when the entry mode changes', () => {
    const state = after({ type: 'selectCard', card: { participantId: ana, index: 0 } }, { type: 'pickMode', participantId: ana, mode: 'grid' });

    expect(modeOf(state, ana)).toBe('grid');
    expect(state.editing).toBeUndefined();
  });

  it('closes the keypad, the cards entered staying', () => {
    const state = after(
      { type: 'pickMode', participantId: ana, mode: 'grid' },
      { type: 'selectCard', card: { participantId: ana, index: 0 } },
      { type: 'putCard', value: 7 },
      { type: 'closeKeypad' }
    );

    expect(state.editing).toBeUndefined();
    expect(gridOf(state, ana)[0]).toBe(7);
  });

  it('moves the keypad on to the next empty card', () => {
    const state = after(
      { type: 'pickMode', participantId: ana, mode: 'grid' },
      { type: 'selectCard', card: { participantId: ana, index: 0 } },
      { type: 'putCard', value: 7 }
    );

    expect(gridOf(state, ana)[0]).toBe(7);
    expect(state.editing).toEqual({ participantId: ana, index: 1 });
  });

  it('stays on a card emptied', () => {
    const state = after({ type: 'selectCard', card: { participantId: ana, index: 5 } }, { type: 'putCard', value: null });

    expect(state.editing).toEqual({ participantId: ana, index: 5 });
  });

  it('ignores a value while no card is picked', () => {
    const state = after({ type: 'putCard', value: 3 });

    expect(state).toEqual(INITIAL_SKYJO_SHEET);
  });

  it('steps a typed total, kept within what a grid can make', () => {
    const state = after({ type: 'typeTotal', participantId: ana, text: '140' }, { type: 'stepTotal', participantId: ana, delta: 10 });

    expect(entryTotal(state, ana)).toBe(144);
  });

  it('totals a grid entered card by card', () => {
    const state = after(
      { type: 'pickMode', participantId: ana, mode: 'grid' },
      { type: 'selectCard', card: { participantId: ana, index: 0 } },
      { type: 'putCard', value: 7 },
      { type: 'putCard', value: -2 }
    );

    expect(entryTotal(state, ana)).toBe(5);
  });
});
