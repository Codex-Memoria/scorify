import { afterEach, describe, expect, it, jest } from '@jest/globals';
import type { ViewStyle } from 'react-native';
import { Keyboard, StyleSheet, Text } from 'react-native';
import { screen } from '@testing-library/react-native';
import { entriesOf } from '@/lib/records';
import { atLargestText } from '@/test/atLargestText';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import type { ThemeId } from '@/theme/theme.types';
import { classic } from '@/theme/themes';
import { Button } from '@/ui/buttons/Button';
import { MIN_BOTTOM_INSET_PT } from '@/ui/layout/useBottomInset';
import { Footer } from '@/ui/layout/Footer';
import { TabBarProvider } from '@/ui/layout/TabBarProvider';

/** A keyboard 259 pt high at the bottom of a 740 pt screen. */
const COVERING_FRAME = { height: 259, screenY: 481, width: 360, screenX: 0 };
/** The gap between the keyboard and the visible bottom of the primary button (decision 0012). */
const VISIBLE_GAP_PT = 12;
/**
 * How far each theme's primary button shadow hangs below its box: the `0 <y>px 0` of its `shadow.button`, or the
 * `0 5px 0` a theme with a `primaryRelief` draws (the glow of galaxy sits at 0 y and does not count). Written by
 * hand and typed by theme: a new theme needs an entry.
 */
const PRIMARY_RELIEF_PT: Readonly<Record<ThemeId, number>> = {
  classic: 2,
  cards: 3,
  toys: 2,
  candy: 2,
  rock: 3,
  galaxy: 3,
  ancient: 2,
  pixel: 5,
  knight: 5,
  vault: 5,
  wood: 3,
  contrast: 3,
};

afterEach(() => {
  jest.restoreAllMocks();
});

const footer = (
  <Footer>
    <Text>Valider</Text>
  </Footer>
);

/** The style of the nearest flex box above `element`. */
function flexBoxAbove(element: HostElement): ViewStyle {
  for (let node = element.parent; node; node = node.parent) {
    const style: ViewStyle = StyleSheet.flatten(node.props.style) ?? {};
    if (style.flexDirection !== undefined) return style;
  }
  return {};
}

describe('Footer', () => {
  it('lays its actions side by side below the largest text tier', async () => {
    await renderApp(footer);

    expect(flexBoxAbove(screen.getByText('Valider')).flexDirection).toBe('row');
  });

  it('stacks its actions at the largest text tier, the first one on top and the last one at the bottom', async () => {
    atLargestText();
    await renderApp(
      <Footer>
        <Button label="Terminer" variant="secondary" onPress={() => undefined} />
        <Button label="Tour 2" onPress={() => undefined} />
      </Footer>
    );

    const [top, bottom] = [screen.getByRole('button', { name: 'Terminer' }), screen.getByRole('button', { name: 'Tour 2' })];
    expect(flexBoxAbove(bottom).flexDirection).toBe('column');
    expect(screen.getAllByRole('button')).toEqual([top, bottom]);
  });

  it('keeps 12 pt between the keyboard and the visible bottom of the button once stacked', async () => {
    atLargestText();
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(COVERING_FRAME);
    await renderApp(footer);

    expect(barPaddingBottom('Valider')).toBe(VISIBLE_GAP_PT + PRIMARY_RELIEF_PT.classic);
  });

  it('keeps the home indicator clear under its actions', async () => {
    await renderApp(footer);

    expect(barPaddingBottom('Valider')).toBe(MIN_BOTTOM_INSET_PT + classic.space.xs);
  });

  it('leaves as much space under its actions as above them on a tab, whose bar clears the home indicator', async () => {
    await renderApp(<TabBarProvider>{footer}</TabBarProvider>);

    expect(barPaddingBottom('Valider')).toBe(classic.space.lg);
  });

  it('keeps 12 pt between the keyboard and the visible bottom of the button on a tab too', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(COVERING_FRAME);
    await renderApp(<TabBarProvider>{footer}</TabBarProvider>);

    expect(barPaddingBottom('Valider')).toBe(VISIBLE_GAP_PT + PRIMARY_RELIEF_PT.classic);
  });

  it.each(entriesOf(PRIMARY_RELIEF_PT))(
    'leaves 12 pt between the keyboard and the visible bottom of the %s button, whose %d pt relief hangs below its box',
    async (id, reliefPt) => {
      jest.spyOn(Keyboard, 'metrics').mockReturnValue(COVERING_FRAME);
      await renderInTheme(id, footer);

      expect(barPaddingBottom('Valider')).toBe(VISIBLE_GAP_PT + reliefPt);
    }
  );

  it('lets the dark stage show through, without a line above it', async () => {
    await renderApp(
      <Footer tone="stage">
        <Text>Rejouer</Text>
      </Footer>
    );

    expect(screen.getByText('Rejouer').parent?.parent).toHaveStyle({ backgroundColor: 'transparent', borderTopWidth: 0 });
  });
});
