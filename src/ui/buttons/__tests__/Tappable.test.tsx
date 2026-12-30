import { describe, expect, it } from '@jest/globals';
import { Text } from 'react-native';
import { screen } from '@testing-library/react-native';
import { holdFinger } from '@/test/holdFinger';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Tappable } from '@/ui/buttons/Tappable';

describe('Tappable', () => {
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
});
