import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { BigScore } from '@/features/round-entry/components/BigScore';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { renderApp } from '@/test/render';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('BigScore', () => {
  it('reads and says a score with its side, so two sides at 0 are told apart', async () => {
    const said = heardAnnouncements();
    await renderApp(<BigScore side="Bleus" value={4} />);

    await screen.rerender(<BigScore side="Bleus" value={5} />);

    expect(said).toEqual([fr.common.labelled('Bleus', fr.format.score(5))]);
    expect(screen.getByLabelText(fr.common.labelled('Bleus', fr.format.score(5)))).toBeOnTheScreen();
  });
});
