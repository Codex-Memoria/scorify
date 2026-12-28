import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import type { LineSheetSeat } from '@/features/round-entry/lines/utils/lineSheetRows';
import { openingSeat, seatToEnterAfter } from '@/features/round-entry/lines/utils/seatPages';

const seat = (id: string, hasTotal: boolean): LineSheetSeat => ({
  participant: { id: toParticipantId(id), guestName: id, color: 0 },
  name: id,
  standing: hasTotal ? { total: 0 } : null,
});

describe('openingSeat', () => {
  it('is the first seat with nothing typed, else the first', () => {
    expect(openingSeat([seat('a', true), seat('b', false)])?.name).toBe('b');
    expect(openingSeat([seat('a', true), seat('b', true)])?.name).toBe('a');
    expect(openingSeat([])).toBeUndefined();
  });
});

describe('seatToEnterAfter', () => {
  const seats = [seat('a', false), seat('b', false), seat('c', true)];

  it('goes round the table to the next seat with nothing typed, never the one shown', () => {
    expect(seatToEnterAfter(seats, toParticipantId('a'))?.name).toBe('b');
    expect(seatToEnterAfter(seats, toParticipantId('b'))?.name).toBe('a');
    expect(seatToEnterAfter(seats, toParticipantId('c'))?.name).toBe('a');
  });

  it('is none once every other seat has something', () => {
    expect(seatToEnterAfter([seat('a', false), seat('b', true)], toParticipantId('a'))).toBeUndefined();
  });
});
