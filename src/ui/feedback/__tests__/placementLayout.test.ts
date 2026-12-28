import { describe, expect, it } from '@jest/globals';
import { classic, themes } from '@/theme/themes';
import { MAX_SHEET_WIDTH_PT, placementLayout } from '@/ui/feedback/placementLayout';

describe('placementLayout', () => {
  it('centres a card on the dimmed screen, at a readable width, rounded on every side', () => {
    const { scrim, panel } = placementLayout(classic, 'center', 34);

    expect(scrim).toMatchObject({ justifyContent: 'center', padding: classic.space.xxl });
    expect(panel).toMatchObject({ maxWidth: 400, borderRadius: classic.radius.sheet, padding: classic.space.xl });
    expect(panel.paddingBottom).toBeUndefined();
  });

  it('lays a sheet along the bottom edge, rounded on top only, up to the sheet width', () => {
    const { scrim, panel } = placementLayout(classic, 'bottom', 34);

    expect(scrim).toMatchObject({ justifyContent: 'flex-end' });
    expect(panel).toMatchObject({
      width: '100%',
      maxWidth: MAX_SHEET_WIDTH_PT,
      borderTopLeftRadius: classic.radius.sheet,
      borderTopRightRadius: classic.radius.sheet,
    });
    expect(panel.borderRadius).toBeUndefined();
  });

  it('keeps the home indicator clear under a sheet, on top of its own padding', () => {
    expect(placementLayout(classic, 'bottom', 34).panel.paddingBottom).toBe(classic.space.xl + 34);
    expect(placementLayout(classic, 'bottom', 0).panel.paddingBottom).toBe(classic.space.xl);
  });

  it('takes the sheet radius of the theme, none at all for pixel', () => {
    expect(placementLayout(themes.pixel, 'bottom', 0).panel.borderTopLeftRadius).toBe(0);
  });
});
