import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { toParticipantId } from '@/domain/game/ids';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';
import { classic, playerColor } from '@/theme/themes';

const SIZE = classic.size.avatarMd;
const seatId = toParticipantId('a');

/** The style of the badge the initials sit on; avatars are hidden from screen readers. */
const badgeOf = (initials: string): Record<string, unknown> =>
  styleOf(required(screen.getByText(initials, { includeHiddenElements: true }).parent, 'the badge'));

/** The style of the badge of an avatar that shows a picture, so has no initials to find it by. */
const pictureBadge = (): Record<string, unknown> => styleOf(required(hostChildren(required(screen.root, 'the rendered tree'))[0], 'the badge'));

beforeEach(() => {
  resetApp();
});

describe('ParticipantAvatar', () => {
  it('writes a team’s initials on the colour of its seat, with no ring', async () => {
    const members = [{ guestName: 'Ana' }, { guestName: 'Ben' }];
    await renderApp(<ParticipantAvatar seat={{ id: seatId, members, teamName: 'Les Bleus', color: 1 }} size={SIZE} />);

    expect(badgeOf('LB')).toMatchObject({ backgroundColor: playerColor(classic, 1).bg });
    expect(badgeOf('LB')).not.toHaveProperty('borderStyle');
  });

  it('draws the picture of a registered player, ringed in the colour of its seat', async () => {
    const player = await testApp().services.players.save({ name: 'Ada Lovelace', avatar: 'fox' });
    await renderApp(<ParticipantAvatar seat={{ id: seatId, playerId: player.id, color: 1 }} size={SIZE} />);

    expect(pictureBadge()).toMatchObject({ borderColor: playerColor(classic, 1).bg });
    expect(screen.queryByText('AL', { includeHiddenElements: true })).not.toBeOnTheScreen();
  });
});
