import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Verdict } from '@/components/Verdict';
import { heardAnnouncements } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Verdict', () => {
  it('tells VoiceOver when the verdict changes', async () => {
    const said = heardAnnouncements();
    await renderApp(<Verdict text="Il manque 6 points" color={classic.colors.text} />);

    await screen.rerender(<Verdict text="Contrat rempli" color={classic.colors.text} />);

    expect(said).toEqual(['Contrat rempli']);
  });
});
