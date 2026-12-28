import { describe, expect, it } from '@jest/globals';
import type { WhoStartsState } from '@/features/play/utils/whoStartsReducer';
import { WHO_STARTS_INITIAL, whoStartsReducer } from '@/features/play/utils/whoStartsReducer';

const tossing: WhoStartsState = { ...WHO_STARTS_INITIAL, busy: true };

describe('whoStartsReducer', () => {
  it('switches mode when nothing is under way', () => {
    expect(whoStartsReducer(WHO_STARTS_INITIAL, { type: 'modeChosen', mode: 'draw' }).mode).toBe('draw');
  });

  it('keeps the mode while a toss is under way', () => {
    expect(whoStartsReducer(tossing, { type: 'modeChosen', mode: 'draw' }).mode).toBe('coin');
  });

  it('calls a side, and calls nothing when the same side is tapped again', () => {
    const called = whoStartsReducer(WHO_STARTS_INITIAL, { type: 'callToggled', side: 'tails' });

    expect(called.call).toBe('tails');
    expect(whoStartsReducer(called, { type: 'callToggled', side: 'tails' }).call).toBeUndefined();
  });

  it('forgets the last side when a toss starts, and shows the new one when it lands', () => {
    const started = whoStartsReducer({ ...WHO_STARTS_INITIAL, coin: 'heads' }, { type: 'tossStarted' });

    expect(started).toMatchObject({ coin: undefined, busy: true });
    expect(whoStartsReducer(started, { type: 'coinLanded', side: 'tails' })).toMatchObject({ coin: 'tails', busy: false });
  });

  it('moves the highlight during a draw and keeps the drawn seat at its end', () => {
    const started = whoStartsReducer({ ...WHO_STARTS_INITIAL, mode: 'draw', drawn: 1 }, { type: 'drawStarted' });
    const lit = whoStartsReducer(started, { type: 'seatLit', index: 2 });

    expect(lit).toMatchObject({ drawn: undefined, highlight: 2, busy: true });
    expect(whoStartsReducer(lit, { type: 'seatDrawn', index: 2 })).toMatchObject({ drawn: 2, busy: false });
  });
});
