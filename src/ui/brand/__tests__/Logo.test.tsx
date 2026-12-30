import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import { atLargestText } from '@/test/atLargestText';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { BRAND_TEXT_SCALE } from '@/theme/scale';
import { Logo } from '@/ui/brand/Logo';

const INK = '#123456';
const LOGO = <Logo sizePt={30} color={INK} />;

/** The two parts of the logo: the emblem's box, then the name. */
const partOf = (index: 0 | 1): TestInstance => required(hostChildren(screen.getByRole('header', { name: 'Scorify' }))[index], `part ${index}`);
const name = (): TestInstance => partOf(1);
/** The « i » drawn in the middle of the name. */
const letterI = (): TestInstance => required(hostChildren(name())[0], 'the i');

beforeEach(() => {
  resetApp();
});

describe('Logo', () => {
  it('keeps the name and its « i » at the drawn size, whatever the text size', async () => {
    atLargestText();

    await renderInTheme('classic', LOGO);

    expect(styleOf(name()).fontSize).toBe(30);
    expect(name().props.maxFontSizeMultiplier).toBe(BRAND_TEXT_SCALE);
    expect(styleOf(letterI()).width).toBeCloseTo(5.1);
  });
});
