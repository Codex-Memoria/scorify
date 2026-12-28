import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { holdFinger } from '@/test/holdFinger';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { HeaderAction } from '@/ui/buttons/HeaderAction';

describe('HeaderAction', () => {
  it('is a button that runs its action', async () => {
    const onPress = jest.fn();
    await renderApp(<HeaderAction label="Nouveau" onPress={onPress} />);

    await userEvent.press(screen.getByRole('button', { name: 'Nouveau' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('dims under the finger', async () => {
    await renderApp(<HeaderAction label="Nouveau" onPress={() => undefined} />);

    await holdFinger(screen.getByRole('button', { name: 'Nouveau' }));

    expect(screen.getByRole('button', { name: 'Nouveau' })).toHaveStyle({ opacity: classic.opacity.pressedSurface });
  });
});
