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
  it('gives a long single word the whole width of the band at the largest text size: the avatar and the name alone on the first line', async () => {
    atLargestText();
    await renderApp(card('Bartholomee'));

    const name = screen.getByRole('header', { name: 'Bartholomee' });
    expect(name.parent?.children).toEqual([screen.getByText('BA', { includeHiddenElements: true }).parent, name]);
    expect(styleOf(bandOf(name)).flexWrap).toBeUndefined();
  });
});
