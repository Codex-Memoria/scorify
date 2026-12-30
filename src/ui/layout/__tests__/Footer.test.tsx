import { afterEach, describe, expect, it, jest } from '@jest/globals';
import type { ViewStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { screen } from '@testing-library/react-native';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Footer } from '@/ui/layout/Footer';
import { TabBarProvider } from '@/ui/layout/TabBarProvider';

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

  it('leaves as much space under its actions as above them on a tab, whose bar clears the home indicator', async () => {
    await renderApp(<TabBarProvider>{footer}</TabBarProvider>);

    expect(barPaddingBottom('Valider')).toBe(classic.space.lg);
  });

  it('lets the dark stage show through, without a line above it', async () => {
    await renderApp(
      <Footer tone="stage">
        <Text>Rejouer</Text>
      </Footer>
    );

    expect(screen.getByText('Rejouer').parent?.parent).toHaveStyle({ backgroundColor: 'transparent', borderTopWidth: 0 });
  });
});
