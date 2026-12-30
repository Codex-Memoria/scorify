import { describe, expect, it } from '@jest/globals';
import { boxName } from '@/catalog/guides';

describe('boxName', () => {
  const name = { fr: 'Les Aventuriers du Rail', en: 'Ticket to Ride' };

  it('is the French name in French and the English one in every other language', () => {
    expect(boxName(name, 'fr')).toBe('Les Aventuriers du Rail');
    expect(boxName(name, 'en')).toBe('Ticket to Ride');
    expect(boxName(name, 'de')).toBe('Ticket to Ride');
  });
});
