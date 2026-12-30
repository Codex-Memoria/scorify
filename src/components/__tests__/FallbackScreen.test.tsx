import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { FallbackScreen } from '@/components/FallbackScreen';

describe('FallbackScreen', () => {
  it('heads the message with its title and offers the link under the retry button', async () => {
    const share = jest.fn();
    await render(
      <FallbackScreen
        title="Oups"
        body="La base ne répond pas."
        retryLabel="Réessayer"
        onRetry={jest.fn()}
        link={{ label: 'Partager le journal', onPress: share }}
      />
    );

    expect(screen.getByRole('header', { name: 'Oups' })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Partager le journal' }));
    expect(share).toHaveBeenCalledTimes(1);
  });
});
