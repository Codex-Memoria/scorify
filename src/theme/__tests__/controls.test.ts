import { describe, expect, it } from '@jest/globals';
import { contrastRatio, shownOver } from '@/theme/color';
import { shadowDropPt } from '@/theme/controls';
import { themeList } from '@/theme/themes';

describe('derived control looks', () => {
  it('keeps every theme’s button at 48 points or more: the least height of a dialog button', () => {
    expect(themeList.filter((th) => th.button.height < 48).map((th) => th.id)).toEqual([]);
  });

  it('reads the primary on the header at 4.5:1 on the header, and the text on it at 4.5:1, in every theme', () => {
    // The badge of a game writes its initials in the first, and the header action its label in the second.
    const failures = themeList.flatMap(({ id, colors: { hero, heroPrimary } }) => [
      ...(contrastRatio(heroPrimary.bg, hero) < 4.5 ? [`${id}: primary on the header ${contrastRatio(heroPrimary.bg, hero).toFixed(2)}`] : []),
      ...(contrastRatio(heroPrimary.fg, heroPrimary.bg) < 4.5
        ? [`${id}: text on it ${contrastRatio(heroPrimary.fg, heroPrimary.bg).toFixed(2)}`]
        : []),
    ]);
    expect(failures).toEqual([]);
  });

  it('sets the chosen segment of the header at 3:1 against its rail in every theme', () => {
    const failures = themeList.flatMap(({ id, colors: { hero }, segment }) => {
      const ratio = contrastRatio(segment.hero.on.bg, shownOver(segment.hero.track, hero));
      return ratio < 3 ? [`${id}: ${ratio.toFixed(2)}`] : [];
    });
    expect(failures).toEqual([]);
  });
});

describe('shadowDropPt', () => {
  it('rejects a shadow whose layer does not start with its offsets', () => {
    expect(() => shadowDropPt('#000 0 2px 0')).toThrow('#000 0 2px 0');
    expect(() => shadowDropPt('')).toThrow('Expected a box shadow');
  });
});

describe('layout colours', () => {
  it('edge both start tiles in the page’s ink exactly when either fill is under 3:1 against the page', () => {
    for (const { colors } of themeList) {
      const blends = [colors.hero, colors.primary].some((fill) => contrastRatio(fill, colors.bg) < 3);
      expect(colors.startTileEdge).toBe(blends ? colors.onBg : undefined);
    }
  });
});
