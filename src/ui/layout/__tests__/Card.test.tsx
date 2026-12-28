import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { themes } from '@/theme/themes';
import { Card } from '@/ui/layout/Card';

describe('Card', () => {
  it('keeps every View prop when it is not pressable', async () => {
    await renderApp(
      <Card accessible accessibilityLabel="Score de Ana" accessibilityLiveRegion="polite" accessibilityState={{ busy: true }}>
        <Text>12</Text>
      </Card>
    );

    const card = screen.getByLabelText('Score de Ana');
    expect(card).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(card).toHaveProp('accessibilityState', { busy: true });
  });

  it('runs its action when it has one', async () => {
    const pressed: string[] = [];
    await renderApp(
      <Card onPress={() => pressed.push('open')} accessibilityRole="button" accessibilityLabel="Ouvrir la partie">
        <Text>Skyjo</Text>
      </Card>
    );

    await userEvent.press(screen.getByRole('button', { name: 'Ouvrir la partie' }));

    expect(pressed).toEqual(['open']);
  });

  it('draws the border of a theme that has one', async () => {
    const { galaxy } = themes;
    await renderInTheme('galaxy', <Card accessible accessibilityLabel="Score de Ana" />);

    expect(screen.getByLabelText('Score de Ana')).toHaveStyle({ borderWidth: galaxy.border.regular, borderColor: galaxy.colors.cardBorder });
  });

  it('draws no border on a theme without one', async () => {
    await renderApp(<Card accessible accessibilityLabel="Score de Ana" />);

    expect(screen.getByLabelText('Score de Ana')).toHaveStyle({ borderWidth: 0 });
  });

  it('is a plain panel, not a button, without an action', async () => {
    await renderApp(
      <Card>
        <Text>Contenu</Text>
      </Card>
    );

    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });

  it('exposes no role for a card given none, which is why its type requires one', async () => {
    // @ts-expect-error: a card that takes a press says what it is
    await renderApp(<Card onPress={() => undefined} accessibilityLabel="Ouvrir" />);

    expect(screen.queryByRole('button', { name: 'Ouvrir' })).not.toBeOnTheScreen();
  });
});
