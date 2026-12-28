import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { act, fireEvent, screen, userEvent } from '@testing-library/react-native';
import type { GameMenuItem } from '@/components/GameMenu';
import { GameMenu } from '@/components/GameMenu';
import { isGroupedByAncestor, modalOf, requestCloseOf } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

/** The menu with two entries, recording which one ran and whether it closed. */
async function renderMenu(): Promise<{ ran: string[]; closed: number[] }> {
  const ran: string[] = [];
  const closed: number[] = [];
  const items: GameMenuItem[] = [
    { key: 'order', label: 'Ordre de jeu', onPress: () => ran.push('order'), danger: false },
    { key: 'delete', label: 'Supprimer la partie', onPress: () => ran.push('delete'), danger: true },
  ];
  await renderApp(<GameMenu visible items={items} onClose={() => closed.push(1)} />);
  return { ran, closed };
}

describe('game menu', () => {
  it('lets screen readers reach each entry, which closes the menu then runs', async () => {
    const { ran, closed } = await renderMenu();

    expect(screen.getAllByRole('menuitem').map(isGroupedByAncestor)).toEqual([false, false]);
    await userEvent.press(screen.getByRole('menuitem', { name: 'Supprimer la partie' }));

    expect([ran, closed.length]).toEqual([['delete'], 1]);
  });

  it('closes on the screen reader’s escape gesture', async () => {
    const { closed } = await renderMenu();

    await fireEvent(modalOf(screen.getByRole('menuitem', { name: 'Ordre de jeu' })), 'accessibilityEscape');

    expect(closed).toHaveLength(1);
  });

  it('closes on the system’s Back button', async () => {
    const { closed } = await renderMenu();

    await act(() => requestCloseOf(screen.getByRole('menuitem', { name: 'Ordre de jeu' }))());

    expect(closed).toHaveLength(1);
  });

  it('closes on a tap beside the menu, running nothing', async () => {
    const { ran, closed } = await renderMenu();
    const backdrop = required(modalOf(screen.getByRole('menuitem', { name: 'Ordre de jeu' })).parent, 'the backdrop');

    await userEvent.press(backdrop);

    expect([ran, closed.length]).toEqual([[], 1]);
  });
});
