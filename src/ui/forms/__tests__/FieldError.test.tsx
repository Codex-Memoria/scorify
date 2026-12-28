import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { heardAnnouncements } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { FieldError } from '@/ui/forms/FieldError';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('FieldError', () => {
  it('writes what is wrong in the danger colour, as an assertive live region', async () => {
    await renderApp(<FieldError message="Donne un nom au jeu." />);

    const error = screen.getByText('Donne un nom au jeu.');
    expect(error).toHaveStyle({ color: classic.colors.danger });
    expect(error).toHaveProp('accessibilityLiveRegion', 'assertive');
  });

  it('writes in the header band’s ink on the header band, where the danger colour is not checked for contrast', async () => {
    await renderApp(<FieldError tone="hero" message="Donne un nom au jeu." />);

    expect(screen.getByText('Donne un nom au jeu.')).toHaveStyle({ color: classic.colors.onHero });
  });

  it('says it once as it appears, where there is no live region to say it', async () => {
    const said = heardAnnouncements();

    await renderApp(<FieldError message="Donne un nom au jeu." />);

    expect(said).toEqual(['Donne un nom au jeu.']);
  });
});
