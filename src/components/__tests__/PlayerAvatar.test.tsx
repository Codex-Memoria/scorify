import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { avatarPlace } from '@/domain/avatars/avatars';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { classic, playerColor } from '@/theme/themes';

describe('PlayerAvatar', () => {
  it('writes the initials on the colour of the avatar', async () => {
    await renderApp(<PlayerAvatar player={{ name: 'Ada Lovelace', avatar: 'fox' }} size={classic.size.avatarMd} />);

    const badge = required(screen.getByText('AL', { includeHiddenElements: true }).parent, 'the badge');
    expect(styleOf(badge)).toMatchObject({ backgroundColor: playerColor(classic, avatarPlace('fox')).bg });
  });
});
