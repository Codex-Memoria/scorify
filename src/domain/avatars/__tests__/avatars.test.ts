import { describe, expect, it } from '@jest/globals';
import type { AvatarId } from '@/domain/avatars/avatars';
import { AVATARS, avatarOfPlace, avatarPlace, isAvatarId, newPlayerAvatar } from '@/domain/avatars/avatars';
import { PALETTE_SIZE } from '@/domain/game/colors';

describe('avatar registry', () => {
  it('gives every avatar its own id', () => {
    const ids = AVATARS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('knows its ids and nothing else', () => {
    expect(isAvatarId('fox')).toBe(true);
    expect(isAvatarId('unicorn')).toBe(false);
    expect(isAvatarId(3)).toBe(false);
  });

  it('refuses an avatar this version does not have', () => {
    // An id typed by hand: a stored one is checked with isAvatarId first.
    expect(() => avatarPlace('unicorn' as AvatarId)).toThrow('Unknown avatar unicorn');
  });
});

describe('avatar of a place', () => {
  it('refuses a place outside the palette', () => {
    expect(() => avatarOfPlace(PALETTE_SIZE, new Set())).toThrow(`No avatar of place ${PALETTE_SIZE}`);
  });

  it('starts the place over once all its avatars are worn', () => {
    const worn = new Set(AVATARS.filter((a) => a.place === 0).map((a) => a.id));
    expect(avatarOfPlace(0, worn)).toBe('superhero');
  });
});

describe('new player avatar', () => {
  it('goes to the place the fewest players wear', () => {
    expect(avatarPlace(newPlayerAvatar(['superhero', 'alien']))).toBe(2);
    expect(avatarPlace(newPlayerAvatar(['fox']))).toBe(0);
  });
});
