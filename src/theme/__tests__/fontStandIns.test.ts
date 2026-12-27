import { describe, expect, it } from '@jest/globals';
import { fontIn, themeIn } from '@/theme/fontStandIns';
import { themes } from '@/theme/themes';

describe('font stand-ins', () => {
  it('draw a language a font lacks letters of in the stand-in, and others in the font', () => {
    expect(fontIn('ScorifyTerminal_400Regular', 'pl')).toBe('DMMono_400Regular');
    expect(fontIn('ScorifyTerminal_400Regular', 'fr')).toBe('ScorifyTerminal_400Regular');
  });

  it('change a theme only where its fonts need it', () => {
    expect(themeIn(themes.classic, 'pl')).toBe(themes.classic);
    expect(themeIn(themes.vault, 'fr')).toBe(themes.vault);
    expect(themeIn(themes.vault, 'pl').fonts).toMatchObject({ display: 'DMMono_400Regular', body: 'DMMono_400Regular' });
  });
});
