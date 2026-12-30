import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import HomeScreen from '@/features/home/screens/HomeScreen';
import { renderInTheme } from '@/test/renderInTheme';
import { resetRouter, setFocused } from '@/test/router';
import { resetApp } from '@/test/testApp';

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
  it('leaves the status bar to the screen under it while the home is not shown', async () => {
    setFocused(false);

    await renderInTheme('classic', <HomeScreen />);

    expect(mockBars).toEqual([]);
  });
});
