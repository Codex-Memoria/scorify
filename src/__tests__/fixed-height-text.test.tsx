import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import HomeScreen from '@/features/home/screens/HomeScreen';
import { textsInFixedHeights } from '@/test/fixedHeights';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderInTheme } from '@/test/renderInTheme';
import { resetRouter } from '@/test/router';
import { resetApp } from '@/test/testApp';
import { themeList } from '@/theme/themes';

// screens-smoke.test.tsx reads each route's first render in the default theme; these are the boxes of
// fixed height that only another theme's lettering or a press brings up.

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('text in boxes of fixed height', () => {
  it.each(themeList.map((th) => th.id))('stays inside the tiles of the home on %s', async (themeId) => {
    await renderInTheme(themeId, <HomeScreen />);

    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
  });
});
