import React from 'react';
import { Plus } from 'lucide-react-native';
import type { JoinModel } from '@/features/play/hooks/usePlayerOrderScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { NameField } from '@/components/NameField';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { Body } from '@/ui/typography/Body';
import { IconButton } from '@/ui/buttons/IconButton';
import { Label } from '@/ui/typography/Label';
import { Row } from '@/ui/layout/Row';
import { Column } from '@/ui/layout/Column';
import { Tappable } from '@/ui/buttons/Tappable';

/** Who can still join the game, and what adding them does. */
export interface AddSeatSectionProps {
  readonly join: JoinModel;
}

/** The registered players not seated, each added by a tap, and a field for a guest by name. */
export function AddSeatSection({ join }: Readonly<AddSeatSectionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm" style={{ paddingTop: th.space.xl }}>
      <Label>{tr.order.add}</Label>
      {join.players.map((player) => (
        <Tappable
          key={player.id}
          onPress={() => join.addPlayer(player)}
          accessibilityRole="button"
          accessibilityLabel={tr.order.addPlayer(player.name)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: th.space.md, minHeight: th.size.touch }}
        >
          <PlayerAvatar player={player} size={th.size.avatarMd} />
          <Body weight="bold" style={{ flex: 1 }} numberOfLines={1}>
            {player.name}
          </Body>
          <Plus size={th.size.iconLg} color={th.colors.accent} strokeWidth={th.stroke.bold} />
        </Tappable>
      ))}
      {/* Top-aligned: the counter under the field must not move the button off the field's line. */}
      <Row align="flex-start" gap="sm">
        <NameField
          label={tr.order.guestName}
          placeholder={tr.order.guestName}
          value={join.guestName}
          onChangeText={join.setGuestName}
          onSubmitEditing={join.addGuest}
          returnKeyType="done"
          grow
        />
        <IconButton label={tr.order.addGuest} onPress={join.addGuest} disabled={!join.canAddGuest}>
          <Plus size={th.size.iconLg} color={th.colors.accent} strokeWidth={th.stroke.bold} />
        </IconButton>
      </Row>
    </Column>
  );
}
