import { describe, expect, it } from '@jest/globals';
import { PALETTE_SIZE } from '@/domain/game/colors';
import { freeSeatPlace } from '@/features/new-game/utils/freeSeatPlace';

describe('free seat place', () => {
  it('takes the first place nobody has', () => {
    expect(freeSeatPlace([{ guestName: 'Ana', color: 0 }])).toBe(1);
  });

  it('repeats the palette in seat order once every place is taken', () => {
    const full = Array.from({ length: PALETTE_SIZE }, (_, color) => ({ guestName: `p${color}`, color }));
    expect(freeSeatPlace(full)).toBe(0);
  });
});
