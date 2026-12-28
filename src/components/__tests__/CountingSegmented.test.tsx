import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { CountingSegmented } from '@/components/CountingSegmented';
import type { Counting } from '@/domain/game/counting';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';

describe('CountingSegmented', () => {
  it('offers the four ways to count, the current one checked', async () => {
    await renderApp(<CountingSegmented value="wins" onChange={() => {}} />);

    expect(screen.getByLabelText(fr.rules.countingTitle)).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: fr.rules.countingWins })).toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.countingPoints })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.countingFinishOrder })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.countingPerPoint })).not.toBeChecked();
  });

  it('says which way is chosen', async () => {
    const chosen: Counting[] = [];
    await renderApp(<CountingSegmented value="points" onChange={(counting) => chosen.push(counting)} />);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingFinishOrder }));

    expect(chosen).toEqual(['finishOrder']);
  });
});
