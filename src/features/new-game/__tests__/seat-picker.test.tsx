import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen, userEvent } from '@testing-library/react-native';
import { toPlayerId } from '@/domain/game/ids';
import { SeatPicker } from '@/features/new-game/components/SeatPicker';
import type { Person, Seat } from '@/features/new-game/utils/lineUp';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { renderApp } from '@/test/render';

afterEach(() => {
  jest.restoreAllMocks();
});

const PEOPLE: readonly Person[] = [
  { id: toPlayerId('p1'), name: 'Camille', avatar: 'superhero' },
  { id: toPlayerId('p2'), name: 'Jean-Baptiste', avatar: 'superhero' },
];

async function renderPicker(onToggle: (person: Person) => void = () => undefined): Promise<void> {
  await renderApp(<SeatPicker people={PEOPLE} seats={[]} onToggle={onToggle} onRemoveGuest={() => undefined} onAdd={() => undefined} />);
}

const widthOf = (name: string): unknown => StyleSheet.flatten(screen.getByLabelText(name).props.style).width;

describe('seat picker', () => {
  it.each([
    ['five a row at the regular text size', () => undefined, '20%'],
    ['three a row from the large text tier on, a 360 dp phone at ×1.3', () => atTextSize(1.3), `${100 / 3}%`],
    ['two a row at the largest text size, where a longer name or « Ajouter » would be cut in a fifth of the row', atLargestText, '50%'],
  ])('lays out the choices %s', async (_tier, setUp, width) => {
    setUp();
    await renderPicker();

    expect(widthOf('Camille')).toBe(width);
    expect(widthOf(fr.newGame.add)).toBe(width);
  });

  it('keeps each name on one line at the regular text size', async () => {
    await renderPicker();

    expect(screen.getByText('Camille')).toHaveProp('numberOfLines', 1);
  });

  it('takes a guest off the table by tapping them, the removal being the hint', async () => {
    const removed: Seat[] = [];
    const guest: Seat = { guestName: 'Max', color: 1 };
    await renderApp(
      <SeatPicker people={PEOPLE} seats={[guest]} onToggle={() => undefined} onRemoveGuest={(seat) => removed.push(seat)} onAdd={() => undefined} />
    );

    const choice = screen.getByRole('checkbox', { name: 'Max' });
    await userEvent.press(choice);

    expect(choice).toBeChecked();
    expect(screen.getByHintText(fr.newGame.removeGuest)).toBe(choice);
    expect(removed).toEqual([guest]);
  });

  it('wraps a name onto further lines, centred, rather than cutting it, at the largest text size', async () => {
    atLargestText();
    await renderPicker();

    const name = screen.getByText('Jean-Baptiste');
    expect(name.props.numberOfLines).toBeUndefined();
    expect(name).toHaveStyle({ textAlign: 'center' });
  });

  it('keeps each choice a checkbox and the add choice a button, at the largest text size too', async () => {
    atLargestText();
    const toggled: string[] = [];
    await renderPicker((person) => toggled.push(person.name));

    await userEvent.press(screen.getByRole('checkbox', { name: 'Camille' }));

    expect(toggled).toEqual(['Camille']);
    expect(screen.getByRole('button', { name: fr.newGame.add })).toBeOnTheScreen();
  });
});
