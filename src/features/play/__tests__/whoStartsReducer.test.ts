import { describe, expect, it } from '@jest/globals';
import type { WhoStartsState } from '@/features/play/utils/whoStartsReducer';
import { WHO_STARTS_INITIAL, whoStartsReducer } from '@/features/play/utils/whoStartsReducer';

const tossing: WhoStartsState = { ...WHO_STARTS_INITIAL, busy: true };

describe('whoStartsReducer', () => {
  it('keeps the mode while a toss is under way', () => {
    expect(whoStartsReducer(tossing, { type: 'modeChosen', mode: 'draw' }).mode).toBe('coin');
  });

  it('calls a side, and calls nothing when the same side is tapped again', () => {
    const called = whoStartsReducer(WHO_STARTS_INITIAL, { type: 'callToggled', side: 'tails' });

    expect(called.call).toBe('tails');
    expect(whoStartsReducer(called, { type: 'callToggled', side: 'tails' }).call).toBeUndefined();
  });
});
