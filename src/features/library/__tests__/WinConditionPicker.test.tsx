import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import type { WinCondition } from '@/domain/game/types';
import { WinConditionPicker } from '@/features/library/components/WinConditionPicker';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';

describe('WinConditionPicker', () => {
  it('offers the highest and the lowest score, the current one checked', async () => {
    await renderApp(<WinConditionPicker value="highest" onChange={() => {}} />);

    expect(screen.getByLabelText(fr.template.winCondition)).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: fr.rules.highestOption })).toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.lowestOption })).not.toBeChecked();
  });

  it('says which condition is chosen', async () => {
    const chosen: WinCondition[] = [];
    await renderApp(<WinConditionPicker value="highest" onChange={(condition) => chosen.push(condition)} />);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.lowestOption }));

    expect(chosen).toEqual(['lowest']);
  });
});
