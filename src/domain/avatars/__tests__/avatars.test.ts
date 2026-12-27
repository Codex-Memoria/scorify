import { describe, expect, it } from '@jest/globals';
import type { AvatarId } from '@/domain/avatars/avatars';
import { AVATAR_FAMILIES, AVATARS, avatarOfPlace, avatarPlace, familyAvatars, isAvatarId, newPlayerAvatar } from '@/domain/avatars/avatars';
import { PALETTE_SIZE } from '@/domain/game/colors';

const PLACES = Array.from({ length: PALETTE_SIZE }, (_, place) => place);

describe('avatar registry', () => {
  it('gives every avatar its own id', () => {
    const ids = AVATARS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('holds one avatar of every palette place in each family', () => {
    for (const family of AVATAR_FAMILIES) {
      const places = familyAvatars(family).map((a) => a.place);
      expect([...places].sort((a, b) => a - b)).toEqual(PLACES);
    }
  });

  it('lists every avatar once across the families, in picker order', () => {
    expect(AVATAR_FAMILIES.flatMap(familyAvatars)).toEqual(AVATARS);
  });

  it('knows its ids and nothing else', () => {
    expect(isAvatarId('fox')).toBe(true);
    expect(isAvatarId('unicorn')).toBe(false);
    expect(isAvatarId(3)).toBe(false);
  });

  it('colours a player by their avatar', () => {
    expect(avatarPlace('fox')).toBe(2);
    expect(avatarPlace('superhero')).toBe(0);
  });

  it('refuses an avatar this version does not have', () => {
    // An id typed by hand: a stored one is checked with isAvatarId first.
    expect(() => avatarPlace('unicorn' as AvatarId)).toThrow('Unknown avatar unicorn');
  });
});

describe('avatar of a place', () => {
  it('takes the first avatar of the place nobody wears', () => {
    expect(avatarOfPlace(0, new Set())).toBe('superhero');
    expect(avatarOfPlace(0, new Set(['superhero']))).toBe('pixelKnight');
  });

  it('refuses a place outside the palette', () => {
    expect(() => avatarOfPlace(PALETTE_SIZE, new Set())).toThrow(`No avatar of place ${PALETTE_SIZE}`);
  });

  it('starts the place over once all its avatars are worn', () => {
    const worn = new Set(AVATARS.filter((a) => a.place === 0).map((a) => a.id));
    expect(avatarOfPlace(0, worn)).toBe('superhero');
  });
});

describe('new player avatar', () => {
  it('starts on the first place', () => {
    expect(avatarPlace(newPlayerAvatar([]))).toBe(0);
  });

  it('goes to the place the fewest players wear', () => {
    expect(avatarPlace(newPlayerAvatar(['superhero', 'alien']))).toBe(2);
    expect(avatarPlace(newPlayerAvatar(['fox']))).toBe(0);
  });

  it('picks an avatar nobody wears on that place', () => {
    const everyPlace = PLACES.map((place) => avatarOfPlace(place, new Set()));
    expect(everyPlace).not.toContain(newPlayerAvatar(everyPlace));
    expect(avatarPlace(newPlayerAvatar(everyPlace))).toBe(0);
  });
});
