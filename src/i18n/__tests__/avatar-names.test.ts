import { describe, expect, it } from '@jest/globals';
import { AVATAR_FAMILIES, AVATARS } from '@/domain/avatars/avatars';
import fr from '@/i18n/fr';

// The other dictionaries are typed by the French one, so it alone is held to the registry.
describe('avatar names', () => {
  it('name every avatar and only them', () => {
    expect(Object.keys(fr.avatars.names).sort()).toEqual(AVATARS.map((a) => a.id).sort());
  });

  it('name every family and only them', () => {
    expect(Object.keys(fr.avatars.families).sort()).toEqual([...AVATAR_FAMILIES].sort());
  });
});
