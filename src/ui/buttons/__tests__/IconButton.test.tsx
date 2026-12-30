import { Text } from 'react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { IconButton } from '@/ui/buttons/IconButton';

describe('IconButton', () => {
  it('is announced unavailable, faded and deaf to presses while disabled', async () => {
    const onPress = jest.fn();
    await renderApp(
      <IconButton label="Monter Ana" disabled onPress={onPress}>
        <Text>↑</Text>
      </IconButton>
    );
    const button = screen.getByRole('button', { name: 'Monter Ana' });

    await userEvent.press(button);

    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ opacity: classic.opacity.disabled });
    expect(onPress).not.toHaveBeenCalled();
  });
});
