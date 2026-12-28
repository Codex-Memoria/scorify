import React from 'react';
import { Text } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { toParticipantId } from '@/domain/game/ids';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { atLargestText } from '@/test/atLargestText';
import { styleOf, type HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

afterEach(() => {
  jest.restoreAllMocks();
});

const card = (name: string) => (
  <SeatCard
    seat={{ id: toParticipantId('a'), guestName: name, color: 0 }}
    name={name}
    badges={<Text>En tête</Text>}
    renderTrailing={() => <Text>Aucun point</Text>}
  >
    <Text>Champ</Text>
  </SeatCard>
);

const bandOf = (element: HostElement): HostElement => required(element.parent, 'the band holding the element');

describe('SeatCard', () => {
  it('never truncates a name, however long, nor at the largest text size', async () => {
    atLargestText();
    await renderApp(card('Alexandra Papadopoulou'));

    expect(screen.getByRole('header', { name: 'Alexandra Papadopoulou' }).props.numberOfLines).toBeUndefined();
  });

  it('gives a long single word the whole width of the band at the largest text size: the avatar and the name alone on the first line', async () => {
    atLargestText();
    await renderApp(card('Bartholomee'));

    const name = screen.getByRole('header', { name: 'Bartholomee' });
    expect(name.parent?.children).toEqual([screen.getByText('BA', { includeHiddenElements: true }).parent, name]);
    expect(styleOf(bandOf(name)).flexWrap).toBeUndefined();
  });

  it('drops the badges and the trailing content under the name at the largest text size', async () => {
    atLargestText();
    await renderApp(card('Camille'));

    const below = bandOf(screen.getByText('En tête'));
    expect(below).toBe(bandOf(bandOf(screen.getByText('Aucun point'))));
    expect(below).not.toBe(bandOf(screen.getByRole('header', { name: 'Camille' })));
    expect(styleOf(below).flexWrap).toBe('wrap');
  });

  it('keeps the trailing content at the end of the band at the largest text size, with or without badges', async () => {
    atLargestText();
    await renderApp(
      <SeatCard seat={{ id: toParticipantId('a'), guestName: 'Camille', color: 0 }} name="Camille" renderTrailing={() => <Text>Aucun point</Text>}>
        <Text>Champ</Text>
      </SeatCard>
    );

    expect(styleOf(bandOf(screen.getByText('Aucun point')))).toMatchObject({ marginLeft: 'auto' });
  });

  it('keeps the badges beside the name at the regular text size, the band wrapping rather than truncating', async () => {
    await renderApp(card('Camille'));

    const name = screen.getByRole('header', { name: 'Camille' });
    expect(bandOf(screen.getByText('En tête'))).toBe(bandOf(name));
    expect(styleOf(bandOf(name)).flexWrap).toBe('wrap');
    expect(name.props.numberOfLines).toBeUndefined();
  });

  it('keeps the trailing content at the end of the band at the regular text size', async () => {
    await renderApp(card('Camille'));

    expect(styleOf(bandOf(screen.getByText('Aucun point')))).toMatchObject({ marginLeft: 'auto', justifyContent: 'flex-end' });
  });
});
