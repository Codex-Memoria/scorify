import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Body } from '@/ui/typography/Body';

describe('HeroNav', () => {
  it('names the screen by a heading, and shows what its right slot is given', async () => {
    await renderApp(<HeroNav label="Nouvelle partie" right={<Body>Valider</Body>} onBack={() => {}} />);

    expect(screen.getByRole('header', { name: 'Nouvelle partie' })).toBeOnTheScreen();
    expect(screen.getByText('Valider')).toBeOnTheScreen();
  });
});
