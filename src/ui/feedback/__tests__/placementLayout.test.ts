import { describe, expect, it } from '@jest/globals';
import { themes } from '@/theme/themes';
import { placementLayout } from '@/ui/feedback/placementLayout';

describe('placementLayout', () => {
  it('takes the sheet radius of the theme, none at all for pixel', () => {
    expect(placementLayout(themes.pixel, 'bottom', 0).panel.borderTopLeftRadius).toBe(0);
  });
});
