import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { MessageSheet } from '@/ui/layout/MessageSheet';

const sheet = (onAction: () => void = () => undefined) => (
  <MessageSheet title="Ordre de jeu" action="Fermer" onAction={onAction} message="Cette partie n’existe plus." />
);

describe('MessageSheet', () => {
  it('shows its title as a heading over its message', async () => {
    await renderApp(sheet());

    expect(screen.getByRole('header', { name: 'Ordre de jeu' })).toBeOnTheScreen();
    expect(screen.getByText('Cette partie n’existe plus.')).toBeOnTheScreen();
  });

  it('closes by its action button', async () => {
    const onAction = jest.fn<() => void>();
    await renderApp(sheet(onAction));

    await userEvent.press(screen.getByRole('button', { name: 'Fermer' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
