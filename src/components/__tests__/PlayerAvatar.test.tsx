import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { avatarPlace } from '@/domain/avatars/avatars';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { classic, playerColor } from '@/theme/themes';

beforeEach(() => {
  resetApp();
});

describe('PlayerAvatar', () => {
  it('draws the player’s avatar, ringed in its colour', async () => {
    await renderApp(<PlayerAvatar player={{ name: 'Ada Lovelace', avatar: 'fox' }} size={classic.size.avatarMd} />);

    const badge = required(hostChildren(required(screen.root, 'the rendered tree'))[0], 'the badge');

    expect(badge).toHaveStyle({ borderColor: playerColor(classic, avatarPlace('fox')).bg });
    expect(required(hostChildren(badge)[0], 'the picture').props.source).toEqual([{ testUri: expect.stringContaining('avatars/fox.png') }]);
    expect(screen.queryByText('AL', { includeHiddenElements: true })).not.toBeOnTheScreen();
  });
});
