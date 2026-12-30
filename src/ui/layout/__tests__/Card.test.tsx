import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderApp } from '@/test/render';
import { renderInTheme } from '@/test/renderInTheme';
import { themes } from '@/theme/themes';
import { Card } from '@/ui/layout/Card';

describe('Card', () => {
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
});
