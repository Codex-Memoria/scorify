import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { Hero } from '@/ui/layout/Hero';

/** The test phone reports no top inset, so the status bar keeps its classic 20 pt. */
const STATUS_BAR_PT = 20;

/** The band that holds `text` directly. */
const bandOf = (text: string): HostElement | null => screen.getByText(text).parent;

describe('Hero', () => {
  it('pads its content below the status bar by xl steps unless told otherwise', async () => {
    await renderApp(
      <Hero>
        <Text>Historique</Text>
      </Hero>
    );

    expect(bandOf('Historique')).toHaveStyle({ paddingTop: STATUS_BAR_PT + 20, paddingBottom: 20 });
  });

  it('clips what a theme with effects draws behind its content', async () => {
    await renderInTheme(
      'galaxy',
      <Hero>
        <Text>Galaxie</Text>
      </Hero>
    );

    expect(bandOf('Galaxie')).toHaveStyle({ overflow: 'hidden' });
  });

  it('does not clip the band of a theme without effects', async () => {
    await renderApp(
      <Hero>
        <Text>Classique</Text>
      </Hero>
    );

    expect(bandOf('Classique')).not.toHaveStyle({ overflow: 'hidden' });
  });
});
