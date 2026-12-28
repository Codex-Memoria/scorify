import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { TargetEndChoice } from '@/components/TargetEndChoice';
import type { TargetEnd } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';

describe('TargetEndChoice', () => {
  it('offers what reaching the target does, the current one checked', async () => {
    await renderApp(<TargetEndChoice value="finishRound" onChange={() => {}} />);

    expect(screen.getByLabelText(fr.rules.targetEnd.title)).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: fr.rules.targetEnd.finishRound })).toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.targetEnd.immediate })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: fr.rules.targetEnd.oneMoreRound })).not.toBeChecked();
  });

  it('says which end is chosen', async () => {
    const chosen: TargetEnd[] = [];
    await renderApp(<TargetEndChoice value="immediate" onChange={(end) => chosen.push(end)} />);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.targetEnd.oneMoreRound }));

    expect(chosen).toEqual(['oneMoreRound']);
  });
});
