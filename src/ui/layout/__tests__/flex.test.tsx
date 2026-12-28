import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';

describe('Row', () => {
  it('lines up its children side by side, spaced by the theme scale', async () => {
    await renderApp(
      <Row accessibilityLabel="Scores" gap="md" paddingX="lg" align="center" justify="space-between">
        <Text>12</Text>
      </Row>
    );

    expect(screen.getByLabelText('Scores')).toHaveStyle({
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'space-between',
    });
  });

  it('wraps its children onto further lines when asked', async () => {
    await renderApp(<Row accessibilityLabel="Règles" wrap gap="xs" />);

    expect(screen.getByLabelText('Règles')).toHaveStyle({ flexWrap: 'wrap', gap: 4 });
  });

  it('spaces wrapped lines apart from the children of a line', async () => {
    await renderApp(<Row accessibilityLabel="Légende" wrap rowGap="sm" columnGap="lg" />);

    expect(screen.getByLabelText('Légende')).toHaveStyle({ rowGap: 8, columnGap: 16 });
  });
});

describe('Column', () => {
  it('stacks its children, taking its share of the free space', async () => {
    await renderApp(<Column accessibilityLabel="Joueurs" flex={1} padding="xl" paddingBottom="xxxl" />);

    expect(screen.getByLabelText('Joueurs')).toHaveStyle({ flexDirection: 'column', flex: 1, padding: 20, paddingBottom: 32 });
  });

  it('keeps its distance from its neighbours and pads each side by the scale', async () => {
    await renderApp(<Column accessibilityLabel="Équipes" marginTop="md" marginBottom="xs" paddingLeft="md" paddingRight="sm" />);

    expect(screen.getByLabelText('Équipes')).toHaveStyle({ marginTop: 12, marginBottom: 4, paddingLeft: 12, paddingRight: 8 });
  });

  it('pads its top and bottom together, and its top apart, by the scale', async () => {
    await renderApp(<Column accessibilityLabel="Fiche" paddingY="md" paddingTop="xs" />);

    expect(screen.getByLabelText('Fiche')).toHaveStyle({ paddingVertical: classic.space.md, paddingTop: classic.space.xs });
  });

  it('lets a computed style override the scale', async () => {
    await renderApp(<Column accessibilityLabel="Podium" gap="sm" style={{ gap: 3 }} />);

    expect(screen.getByLabelText('Podium')).toHaveStyle({ gap: 3 });
  });
});
