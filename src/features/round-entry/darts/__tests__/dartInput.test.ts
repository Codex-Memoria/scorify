import { describe, expect, it } from '@jest/globals';
import type { DartInputState } from '@/features/round-entry/darts/utils/dartInput';
import { dartInputReducer, NO_DARTS } from '@/features/round-entry/darts/utils/dartInput';

const T20 = { sector: 20, ring: 'triple' } as const;
const zoomed: DartInputState = { ...NO_DARTS, keypadRing: 'double', aim: { kind: 'sector', sector: 20 } };

describe('dartInputReducer', () => {
  it('puts a dart in, the keypad back on single and the board back whole', () => {
    expect(dartInputReducer(zoomed, { type: 'add', dart: T20 })).toEqual({ ...NO_DARTS, darts: [T20], lastChange: 'added' });
  });

  it('removes the last dart, closes the zoom, and says a dart came out until the next one goes in', () => {
    const removed = dartInputReducer({ ...zoomed, darts: [T20, T20] }, { type: 'undo' });

    expect(removed).toMatchObject({ darts: [T20], aim: undefined, lastChange: 'removed' });
    expect(dartInputReducer(removed, { type: 'add', dart: T20 }).lastChange).toBe('added');
  });

  it('clears the visit once recorded, or loads one taken back, keeping the mode the player chose', () => {
    const state = { ...zoomed, darts: [T20], chosenMode: 'keypad' } as const;

    expect(dartInputReducer(state, { type: 'reset' })).toEqual({ ...NO_DARTS, chosenMode: 'keypad' });
    const loaded = dartInputReducer(state, { type: 'load', darts: [T20, T20] });

    expect(loaded).toEqual({ ...NO_DARTS, darts: [T20, T20], chosenMode: 'keypad', lastChange: 'loaded', isCorrecting: true });
    expect(dartInputReducer(dartInputReducer(loaded, { type: 'undo' }), { type: 'reset' }).isCorrecting).toBe(false);
  });

  it('opens and closes the zoom, sets the keypad ring, and leaves the zoom for the keypad', () => {
    expect(dartInputReducer(NO_DARTS, { type: 'aim', aim: { kind: 'bull' } }).aim).toEqual({ kind: 'bull' });
    expect(dartInputReducer(zoomed, { type: 'aim', aim: undefined }).aim).toBeUndefined();
    expect(dartInputReducer(NO_DARTS, { type: 'ring', ring: 'triple' }).keypadRing).toBe('triple');
    expect(dartInputReducer(zoomed, { type: 'mode', mode: 'keypad' })).toMatchObject({ chosenMode: 'keypad', aim: undefined });
  });
});
