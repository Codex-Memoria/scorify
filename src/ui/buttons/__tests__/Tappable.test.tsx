import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { Text } from 'react-native';
import { screen, userEvent } from '@testing-library/react-native';
import { holdFinger } from '@/test/holdFinger';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Tappable } from '@/ui/buttons/Tappable';

describe('Tappable', () => {
  it('keeps its own style, at full opacity until pressed, and answers the press', async () => {
    const presses: string[] = [];
    await renderApp(
      <Tappable accessibilityRole="button" accessibilityLabel="Ouvrir la partie" onPress={() => presses.push('open')} style={{ minHeight: 44 }}>
        <Text>Partie</Text>
      </Tappable>
    );
    const row = screen.getByRole('button', { name: 'Ouvrir la partie' });

    expect(row).toHaveStyle({ minHeight: 44, opacity: 1 });
    await userEvent.press(row);
    expect(presses).toEqual(['open']);
  });

  it('dims while pressed', async () => {
    await renderApp(
      <Tappable accessibilityRole="button" accessibilityLabel="Ouvrir la partie" onPress={() => {}}>
        <Text>Partie</Text>
      </Tappable>
    );
    const row = screen.getByRole('button', { name: 'Ouvrir la partie' });

    await holdFinger(row);

    expect(row).toHaveStyle({ opacity: classic.opacity.pressed });
  });

  it('fades while disabled, and a finger on it does not dim it further', async () => {
    await renderApp(
      <Tappable accessibilityRole="button" accessibilityLabel="Ouvrir la partie" disabled onPress={() => {}}>
        <Text>Partie</Text>
      </Tappable>
    );
    const row = screen.getByRole('button', { name: 'Ouvrir la partie' });

    await holdFinger(row);

    expect(row).toBeDisabled();
    expect(row).toHaveStyle({ opacity: classic.opacity.disabled });
  });
});
