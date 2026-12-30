import { describe, expect, it } from '@jest/globals';
import { statusBarStyleOf } from '@/components/statusBarStyle';
import { themes } from '@/theme/themes';

describe('status bar style', () => {
  it.each([
    { top: 'a dark band', screen: 'game/[id]/index', theme: 'classic', style: 'light' },
    { top: 'a tab under a dark band', screen: 'history', theme: 'classic', style: 'light' },
    { top: 'a pale page', screen: 'index', theme: 'classic', style: 'dark' },
    { top: 'a dark page', screen: 'index', theme: 'galaxy', style: 'light' },
    { top: 'a sheet left pale by a dark theme', screen: 'games/choose', theme: 'galaxy', style: 'dark' },
    { top: 'a dark sheet', screen: 'games/choose', theme: 'vault', style: 'light' },
  ] as const)('is $style over $top', ({ screen, theme, style }) => {
    expect(statusBarStyleOf(screen, { isLaunched: true, colors: themes[theme].colors })).toBe(style);
  });

  it('is dark over the launch screen, whatever the theme', () => {
    expect(statusBarStyleOf('(tabs)', { isLaunched: false, colors: themes.galaxy.colors })).toBe('dark');
  });
});
