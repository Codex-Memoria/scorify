import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { holdFinger } from '@/test/holdFinger';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { HeaderAction } from '@/ui/buttons/HeaderAction';

describe('HeaderAction', () => {
  it('dims under the finger', async () => {
    await renderApp(<HeaderAction label="Nouveau" onPress={() => undefined} />);

    await holdFinger(screen.getByRole('button', { name: 'Nouveau' }));

    expect(screen.getByRole('button', { name: 'Nouveau' })).toHaveStyle({ opacity: classic.opacity.pressedSurface });
  });
});
