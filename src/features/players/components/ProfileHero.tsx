import React from 'react';
import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import type { Player } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from '@/ui/buttons/IconButton';
import { TextLink } from '@/ui/buttons/TextLink';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** The player the profile is about, and where its two buttons lead. */
export interface ProfileHeroProps {
  readonly player: Player;
  /** How far the cards under the band ride up over its bottom. */
  readonly overlapPt: number;
  readonly onBack: () => void;
  readonly onEdit: () => void;
}

/** The dark band at the top of a profile: back, edit, the player's avatar, name and first game. */
export function ProfileHero({ player, overlapPt, onBack, onEdit }: Readonly<ProfileHeroProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const statusBarHeight = useStatusBarHeight();
  // Beside the avatar, larger text cuts « Camille »: the name goes under it (decision 0014).
  const isStacked = useTextScale() !== 'regular';
  const Bar = isStacked ? Column : Row;
  return (
    <View style={{ backgroundColor: th.colors.hero, paddingBottom: overlapPt + th.space.lg }}>
      <Row justify="space-between" align="center" paddingX="sm" style={{ paddingTop: statusBarHeight + th.space.sm }}>
        <IconButton label={tr.common.back} onPress={onBack}>
          <ChevronLeft size={th.size.iconLg} color={th.colors.onHero} strokeWidth={th.stroke.regular} />
        </IconButton>
        <Column paddingRight="md">
          <TextLink
            label={tr.common.editShort}
            accessibilityLabel={tr.common.edit(player.name)}
            onPress={onEdit}
            size="callout"
            weight="semi"
            tone="hero"
          />
        </Column>
      </Row>
      <Bar align={isStacked ? 'flex-start' : 'center'} gap={isStacked ? 'sm' : 'lg'} paddingTop="xs" paddingX="xl">
        <PlayerAvatar player={player} size={th.size.avatarXl} />
        <Column style={{ flexShrink: 1 }}>
          <Title accessibilityRole="header" size="largeTitle" color={th.colors.onHero} numberOfLines={isStacked ? undefined : 1}>
            {player.name}
          </Title>
          <Body size="small" color={th.colors.heroMuted}>
            {tr.profile.since(tr.format.monthYear(player.createdAt))}
          </Body>
        </Column>
      </Bar>
    </View>
  );
}
