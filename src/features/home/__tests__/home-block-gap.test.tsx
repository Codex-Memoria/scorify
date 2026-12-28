import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import HomeScreen from '@/features/home/screens/HomeScreen';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp } from '@/test/testApp';
import { SPACE } from '@/theme/scale';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** The padding above the title and above the start tiles, the blocks' gaps under the header and under the title. */
function blockGapsPt(): readonly number[] {
  const titleColumn = required(screen.getByRole('header', { name: fr.home.title }).parent, 'the title column');
  const tilesColumn = required(screen.getByRole('button', { name: fr.home.quick }).parent?.parent, 'the tiles column');
  return [styleOf(titleColumn).paddingTop, styleOf(tilesColumn).paddingTop].map(Number);
}

describe('home block gaps', () => {
  it.each([1, 1.5])('stay wide, under the header and under the title, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await renderInTheme('classic', <HomeScreen />);

    expect(blockGapsPt()).toEqual([SPACE.xxl, SPACE.xxl]);
  });

  it.each([1.6, 2])('tighten at ×%s, the largest tier, where the tiles must clear the tab bar, and stay above the medium step', async (fontScale) => {
    atTextSize(fontScale);
    await renderInTheme('classic', <HomeScreen />);

    expect(blockGapsPt()).toEqual([SPACE.lg, SPACE.lg]);
    expect(SPACE.lg).toBeGreaterThan(SPACE.md);
  });
});
