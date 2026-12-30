import { describe, expect, it } from '@jest/globals';
import { themeIn } from '@/theme/fontStandIns';
import { themes } from '@/theme/themes';

describe('font stand-ins', () => {
  it('change a theme only where its fonts need it', () => {
    expect(themeIn(themes.classic, 'pl')).toBe(themes.classic);
    expect(themeIn(themes.vault, 'fr')).toBe(themes.vault);
    expect(themeIn(themes.vault, 'pl').fonts).toMatchObject({ display: 'DMMono_400Regular', body: 'DMMono_400Regular' });
  });
});
