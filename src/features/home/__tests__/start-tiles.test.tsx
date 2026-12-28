import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import HomeScreen from '@/features/home/screens/HomeScreen';
import de from '@/i18n/de';
import en from '@/i18n/en';
import es from '@/i18n/es';
import fr from '@/i18n/fr';
import italian from '@/i18n/it';
import nl from '@/i18n/nl';
import pl from '@/i18n/pl';
import pt from '@/i18n/pt';
import { atTextSize } from '@/test/atTextSize';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp } from '@/test/testApp';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

const LANGUAGES = [
  ['fr', fr],
  ['en', en],
  ['de', de],
  ['es', es],
  ['it', italian],
  ['nl', nl],
  ['pl', pl],
  ['pt', pt],
] as const;

beforeEach(() => {
  resetApp();
  resetRouter();
});

/** What the home owns of a start tile, whatever the theme: its frame, its corner box and its title's place. */
const FRAME = { flex: 1, aspectRatio: 1, minHeight: 160, overflow: 'hidden' };

/** The wide frame: the width of the column and 0.55 of it tall, no `flex` that would grow it. */
const WIDE_FRAME = { aspectRatio: 1 / 0.55, minHeight: 160, overflow: 'hidden' };

afterEach(() => {
  jest.restoreAllMocks();
});

describe('start tiles by text size', () => {
  it.each([1, 1.3, 1.5])('sit side by side, square, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await renderInTheme('classic', <HomeScreen />);

    const fromGame = screen.getByRole('button', { name: fr.home.fromGame });
    const quick = screen.getByRole('button', { name: fr.home.quick });

    expect(fromGame.parent).toBe(quick.parent);
    expect(styleOf(required(fromGame.parent, 'the row'))).toMatchObject({ flexDirection: 'row' });
    expect(styleOf(fromGame)).toMatchObject(FRAME);
    expect(styleOf(quick)).toMatchObject(FRAME);
  });

  it.each([1.6, 2])('stack one under the other, each wide and as wide as the column, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await renderInTheme('classic', <HomeScreen />);

    const fromGame = screen.getByRole('button', { name: fr.home.fromGame });
    const quick = screen.getByRole('button', { name: fr.home.quick });

    expect(fromGame.parent).toBe(quick.parent);
    expect(styleOf(required(fromGame.parent, 'the column'))).toMatchObject({ flexDirection: 'column' });
    expect(styleOf(fromGame)).toMatchObject(WIDE_FRAME);
    expect(styleOf(quick)).toMatchObject(WIDE_FRAME);
    // In a column `flex` would stretch the tile to the column's height instead of the width's.
    expect(styleOf(fromGame).flex).toBeUndefined();
    expect(styleOf(quick).flex).toBeUndefined();
  });

  it.each(LANGUAGES)('set the %s titles in one line when stacked, which shrinks to fit rather than break a word', async (locale, tr) => {
    atTextSize(2);
    resetApp({ phoneLanguages: [locale] });
    await renderInTheme('pixel', <HomeScreen />);

    for (const [name, broken] of [
      [tr.home.fromGame, tr.home.fromGameBreak],
      [tr.home.quick, tr.home.quickBreak],
    ] as const) {
      expect(titleOf(name).props).toMatchObject({
        children: broken.replaceAll('\n', ' '),
        numberOfLines: 1,
        adjustsFontSizeToFit: true,
        maxFontSizeMultiplier: BOXED_TEXT_SCALE,
      });
    }
  });
});

/** The title of the tile named `name`: the last thing the tile draws. */
function titleOf(name: string): TestInstance {
  const [title] = hostChildren(screen.getByRole('button', { name })).slice(-1);
  if (!title) throw new Error(`The ${name} tile draws no title`);
  return title;
}

describe('start tile titles in every language', () => {
  it.each(LANGUAGES)('keep the lines the %s text is broken into, as a line that outgrows the tile shrinks rather than wraps', async (locale, tr) => {
    resetApp({ phoneLanguages: [locale] });
    await renderInTheme('pixel', <HomeScreen />);

    for (const [name, broken] of [
      [tr.home.fromGame, tr.home.fromGameBreak],
      [tr.home.quick, tr.home.quickBreak],
    ] as const) {
      expect(titleOf(name).props.numberOfLines).toBe(broken.split('\n').length);
    }
  });
});
