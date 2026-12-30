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
import { hostChildren } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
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

afterEach(() => {
  jest.restoreAllMocks();
});

describe('start tiles by text size', () => {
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
