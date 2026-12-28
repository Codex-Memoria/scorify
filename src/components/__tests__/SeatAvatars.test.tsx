import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { SeatAvatars } from '@/components/SeatAvatars';
import { toParticipantId } from '@/domain/game/ids';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';
import { classic } from '@/theme/themes';

const SIZE = classic.size.avatarSm;

beforeEach(() => {
  resetApp();
});

describe('SeatAvatars', () => {
  it('shows a team by its members rather than by its name', async () => {
    const members = [{ guestName: 'Ana' }, { guestName: 'Ben' }];
    await renderApp(<SeatAvatars seat={{ id: toParticipantId('a'), members, teamName: 'Nous', color: 1 }} size={SIZE} />);

    expect(screen.getByText('AN', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('BE', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByText('NO', { includeHiddenElements: true })).not.toBeOnTheScreen();
  });
});
