import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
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

  it('shows the message and the retry button alone without a title or a link', async () => {
    await render(<FallbackScreen body="La base ne répond pas." retryLabel="Réessayer" onRetry={jest.fn()} />);

    expect(screen.queryByRole('header')).not.toBeOnTheScreen();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('scrolls, so that large text never pushes its buttons off the screen', async () => {
    await render(<FallbackScreen body="La base ne répond pas." retryLabel="Réessayer" onRetry={jest.fn()} />);

    const page = screen.getByTestId('fallback-page');

    expect(page).toContainElement(screen.getByRole('button', { name: 'Réessayer' }));
    expect(StyleSheet.flatten(page.props.contentContainerStyle)).toMatchObject({ flexGrow: 1 });
  });
});
