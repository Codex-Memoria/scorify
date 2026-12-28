import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Body } from '@/ui/typography/Body';

describe('HeroNav', () => {
  it('calls onBack from its back button, named by the label it is given', async () => {
    const onBack = jest.fn<() => void>();
    await renderApp(<HeroNav label="Nouvelle partie" backLabel="Changer de jeu" onBack={onBack} />);

    await userEvent.press(screen.getByRole('button', { name: 'Changer de jeu' }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('reads « Retour » without a label of its own', async () => {
    await renderApp(<HeroNav onBack={() => {}} />);

    expect(screen.getByRole('button', { name: fr.common.back })).toBeOnTheScreen();
  });

  it('names the screen by a heading, and shows what its right slot is given', async () => {
    await renderApp(<HeroNav label="Nouvelle partie" right={<Body>Valider</Body>} onBack={() => {}} />);

    expect(screen.getByRole('header', { name: 'Nouvelle partie' })).toBeOnTheScreen();
    expect(screen.getByText('Valider')).toBeOnTheScreen();
  });

  it('has no heading without a label', async () => {
    await renderApp(<HeroNav onBack={() => {}} />);

    expect(screen.queryByRole('header')).toBeNull();
  });
});
