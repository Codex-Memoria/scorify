import { describe, expect, it } from '@jest/globals';
import { nameInputLimit, reachesNameLimit, SEAT_NAME_MAX_LENGTH, sameName } from '@/domain/game/playerNames';

describe('player names', () => {
  it('are the same whatever their case and surrounding spaces', () => {
    expect(sameName('Ana', ' ana ')).toBe(true);
    expect(sameName('ÉLISE', 'élise')).toBe(true);
  });

  it('are the same however the keyboard composes their accents', () => {
    expect(sameName('Élise'.normalize('NFC'), 'Élise'.normalize('NFD'))).toBe(true);
  });

  it('differ by any letter or inner space', () => {
    expect(sameName('Ana', 'Anna')).toBe(false);
    expect(sameName('Jean Marc', 'JeanMarc')).toBe(false);
  });
});

describe('name input limit', () => {
  const atLimit = 'x'.repeat(SEAT_NAME_MAX_LENGTH);

  it('is the name limit for a name within it', () => {
    expect(nameInputLimit('')).toBe(SEAT_NAME_MAX_LENGTH);
    expect(nameInputLimit(atLimit)).toBe(SEAT_NAME_MAX_LENGTH);
  });

  it('is the length of a saved name that exceeds it, which keeps the name whole while it is shortened', () => {
    expect(nameInputLimit(atLimit + 'yyyy')).toBe(SEAT_NAME_MAX_LENGTH + 4);
  });

  it('is reached when typing takes a name from under the limit up to it', () => {
    expect(reachesNameLimit(atLimit.slice(1), atLimit)).toBe(true);
    expect(reachesNameLimit('Ana', atLimit)).toBe(true);
  });

  it('is not reached again while the name stays at or over it, nor while it is under', () => {
    expect(reachesNameLimit(atLimit, atLimit + 'y')).toBe(false);
    expect(reachesNameLimit(atLimit + 'yyyy', atLimit + 'yyy')).toBe(false);
    expect(reachesNameLimit('Ana', 'Anaïs')).toBe(false);
  });
});
