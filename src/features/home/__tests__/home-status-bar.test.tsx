import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import HomeScreen from '@/features/home/screens/HomeScreen';
import { renderInTheme } from '@/test/renderInTheme';
import { resetRouter, setFocused } from '@/test/router';
import { resetApp } from '@/test/testApp';
import type { ThemeId } from '@/theme/theme.types';

/** The styles of the status bars on screen, in the order they mounted. */
const mockBars: string[] = [];

jest.mock('expo-status-bar', () => ({
  StatusBar: ({ style }: { readonly style: string }) => {
    mockBars.push(style);
    return null;
  },
}));

beforeEach(() => {
  resetApp();
  resetRouter();
  mockBars.length = 0;
});

describe('home status bar', () => {
  it.each<[ThemeId, string]>([
    ['classic', 'dark'],
    ['cards', 'light'],
  ])('has icons that read on the page of the %s theme', async (theme, style) => {
    await renderInTheme(theme, <HomeScreen />);

    expect(mockBars.at(-1)).toBe(style);
  });

  it('leaves the status bar to the screen under it while the home is not shown', async () => {
    setFocused(false);

    await renderInTheme('classic', <HomeScreen />);

    expect(mockBars).toEqual([]);
  });
});
