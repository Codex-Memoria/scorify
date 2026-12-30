import { describe, expect, it } from '@jest/globals';
import { statusBarStyleOf } from '@/components/statusBarStyle';

describe('status bar style', () => {
  it.each([
    { top: 'a dark band', screen: 'game/[id]/index', isDarkTheme: false, style: 'light' },
    { top: 'a tab under a dark band', screen: 'history', isDarkTheme: false, style: 'light' },
    { top: 'the page of a pale theme', screen: 'index', isDarkTheme: false, style: 'dark' },
    { top: 'the page of a dark theme', screen: 'index', isDarkTheme: true, style: 'light' },
  ])('is $style over $top', ({ screen, isDarkTheme, style }) => {
    expect(statusBarStyleOf(screen, { isLaunched: true, isDarkTheme })).toBe(style);
  });

  it('is dark over the launch screen, whatever the theme', () => {
    expect(statusBarStyleOf('(tabs)', { isLaunched: false, isDarkTheme: true })).toBe('dark');
  });
});
