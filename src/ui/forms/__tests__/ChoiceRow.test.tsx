import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { ChoiceRow } from '@/ui/forms/ChoiceRow';
import { Segmented } from '@/ui/forms/Segmented';

const OPTIONS = [
  { value: 'highest', label: 'Le plus' },
  { value: 'lowest', label: 'Le moins' },
] as const;

describe('ChoiceRow', () => {
  it('holds the choice under its title and explanation', async () => {
    await renderApp(
      <ChoiceRow title="Qui gagne" sub="Le score qui compte">
        <Segmented label="Qui gagne" options={OPTIONS} value="highest" onChange={() => {}} />
      </ChoiceRow>
    );

    expect(screen.getByText('Qui gagne')).toBeOnTheScreen();
    expect(screen.getByText('Le score qui compte')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Le plus' })).toBeChecked();
  });

  it('writes no explanation when it has none', async () => {
    await renderApp(
      <ChoiceRow title="Qui gagne">
        <Segmented label="Qui gagne" options={OPTIONS} value="lowest" onChange={() => {}} />
      </ChoiceRow>
    );

    expect(screen.getByText('Qui gagne')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Le moins' })).toBeChecked();
    expect(screen.queryByText('Le score qui compte')).not.toBeOnTheScreen();
  });
});
