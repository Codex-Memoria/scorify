import React from 'react';
import { View } from 'react-native';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { argbOf } from '@/test/argbOf';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { symbolFills } from '@/test/symbolFills';
import type { ThemeId } from '@/theme/theme.types';
import { themes } from '@/theme/themes';
import { ThemeMark } from '@/ui/brand/ThemeMark';

/** The emblem of `themeId`, drawn while the current theme is classic. */
async function markOf(themeId: ThemeId): Promise<TestInstance> {
  await renderInTheme(
    'classic',
    <View testID="holder">
      <ThemeMark themeId={themeId} widthPt={40} heightPt={30} />
    </View>
  );

  return required(hostChildren(screen.getByTestId('holder'))[0], 'the mark');
}

describe('ThemeMark', () => {
  it('shows a theme’s picture whole in its box, hidden from screen readers', async () => {
    const mark = await markOf('toys');

    expect(mark.props['aria-hidden']).toBe(true);
    expect(styleOf(mark)).toMatchObject({ width: 40, height: 30 });
    expect(required(hostChildren(mark)[0], 'the picture').props.contentFit).toBe('contain');
  });

  it('draws the symbol in the theme’s own colours, whatever the current theme', async () => {
    const { colors } = themes.contrast;

    const fills = symbolFills(await markOf('contrast'));

    expect(Object.fromEntries(fills)).toMatchObject({
      'left-card-outline': argbOf(colors.bg),
      'left-card': argbOf(colors.onBg),
      'middle-card': argbOf(colors.primary),
      crown: argbOf(colors.primary),
      star: argbOf(colors.onPrimary),
    });
  });
});
