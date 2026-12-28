import React from 'react';
import { Text } from 'react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { holdFinger } from '@/test/holdFinger';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { IconButton } from '@/ui/buttons/IconButton';

describe('IconButton', () => {
  it('is a button named by its label that runs its action', async () => {
    const onPress = jest.fn();
    await renderApp(
      <IconButton label="Monter Ana" onPress={onPress}>
        <Text>↑</Text>
      </IconButton>
    );

    await userEvent.press(screen.getByRole('button', { name: 'Monter Ana' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is a square of the touch size', async () => {
    await renderApp(
      <IconButton label="Monter Ana" onPress={() => {}}>
        <Text>↑</Text>
      </IconButton>
    );

    expect(screen.getByRole('button', { name: 'Monter Ana' })).toHaveStyle({ width: classic.size.touch, height: classic.size.touch });
  });

  it('dims while pressed', async () => {
    await renderApp(
      <IconButton label="Monter Ana" onPress={() => {}}>
        <Text>↑</Text>
      </IconButton>
    );
    const button = screen.getByRole('button', { name: 'Monter Ana' });
    expect(button).not.toHaveStyle({ opacity: classic.opacity.pressed });

    await holdFinger(button);

    expect(button).toHaveStyle({ opacity: classic.opacity.pressed });
  });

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
