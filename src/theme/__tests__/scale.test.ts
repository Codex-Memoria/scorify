import { describe, expect, it } from '@jest/globals';
import { classic as classicSource } from '@/theme/themes/classic.theme';
import { resolveTheme } from '@/theme/resolveTheme';
import { themeList } from '@/theme/themes';

describe('spacing and size scales', () => {
  it('keeps the 48 pt touch target in every theme', () => {
    expect(themeList.filter((theme) => theme.size.touch !== 48).map((theme) => theme.id)).toEqual([]);
  });

  it('orders each scale from the smallest step to the largest', () => {
    const { space, size, type } = resolveTheme(classicSource);
    const icons = [size.iconSm, size.iconMd, size.iconLg, size.iconXl];
    const avatars = [size.avatarSm, size.avatarMd, size.avatarLg, size.avatarXl, size.avatarXxl];
    const pills = [size.pillSm, size.pill];

    // Text sizes in the order TYPE lists them, from captions to displays, each larger than the one before.
    const text = Object.values(type);

    for (const steps of [Object.values(space), icons, avatars, pills, text]) expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(new Set(text).size).toBe(text.length);
  });
});
