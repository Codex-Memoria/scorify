import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { initials } from '@/lib/initials';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import type { PlayerColor, Theme } from '@/theme/theme.types';
import { playerColor } from '@/theme/themes';
import { Title } from '@/ui/typography/Title';

/** Who an avatar stands for and how it is drawn. */
export interface AvatarProps {
  readonly name: string;
  /** A place in the theme's palette. */
  readonly color: number;
  /** A registered player's avatar, the asset `require` gives; replaces the initials. */
  readonly image?: number | undefined;
  readonly size?: number;
  readonly guest?: boolean | undefined;
  readonly dim?: boolean | undefined;
}

/** The initials' size as a share of the badge's diameter; at BOXED_TEXT_SCALE they are half of it, so two capitals still fit the circle. */
const INITIALS_SIZE_RATIO = 0.36;

/** A player's round badge: their avatar ringed in their colour, or their initials on it. */
export function Avatar({ name, color, image, size: sizeProp, guest, dim }: Readonly<AvatarProps>): React.JSX.Element {
  const th = useTheme();
  const size = sizeProp ?? th.size.avatarMd;
  const pc = playerColor(th, color);
  const badge = badgeColors(th, pc, { guest, dim });
  const style: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: badge.bg,
    ...edgeOf(th, badge, { size, guest, image }),
  };
  return (
    <View style={style} aria-hidden>
      {image ? (
        <Image source={image} style={{ width: '100%', height: '100%', borderRadius: size / 2, opacity: dim ? th.opacity.faded : 1 }} />
      ) : (
        // Initials are lettering sized from the badge.
        <Title size={{ pt: Math.round(size * INITIALS_SIZE_RATIO) }} color={badge.fg} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {initials(name)}
        </Title>
      )}
    </View>
  );
}

/** The badge's fill and initials: neutral for a guest, faded for a player who sits out. */
function badgeColors(th: Theme, player: PlayerColor, { guest, dim }: Readonly<Pick<AvatarProps, 'guest' | 'dim'>>): PlayerColor {
  if (guest) return { bg: th.colors.guest.bg, fg: th.colors.guest.fg };
  if (dim) return { bg: th.colors.border, fg: th.colors.textMuted };
  return player;
}

/** The badge's edge: a dashed ring for a guest, or a ring of the player's colour around an avatar. */
function edgeOf(th: Theme, badge: PlayerColor, { size, guest, image }: Readonly<{ size: number } & Pick<AvatarProps, 'guest' | 'image'>>): ViewStyle {
  if (guest) return { borderWidth: th.border.thick, borderStyle: 'dashed', borderColor: th.colors.guest.border };
  // The avatar's own artwork fills the badge, so the colour the player has in the game rings it.
  if (image) return { borderWidth: size >= th.size.avatarLg ? th.border.heavy : th.border.thick, borderColor: badge.bg };
  return {};
}
