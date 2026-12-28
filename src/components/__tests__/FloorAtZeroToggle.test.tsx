import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { FloorAtZeroToggle } from '@/components/FloorAtZeroToggle';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';

describe('FloorAtZeroToggle', () => {
  it('is a switch named by its rule, explained by its hint, in the state it is given', async () => {
    await renderApp(<FloorAtZeroToggle value onChange={() => {}} />);

    const toggle = screen.getByRole('switch', { name: fr.rules.floorAtZero });
    expect(toggle).toBeChecked();
    expect(screen.getByHintText(fr.rules.floorAtZeroSub)).toBe(toggle);
  });

  it('says the state it is turned to', async () => {
    const turned: boolean[] = [];
    await renderApp(<FloorAtZeroToggle value={false} onChange={(floored) => turned.push(floored)} />);

    await userEvent.press(screen.getByRole('switch', { name: fr.rules.floorAtZero }));

    expect(turned).toEqual([true]);
  });
});
