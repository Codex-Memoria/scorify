import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import type { Participant } from '@/domain/game/types';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** A player's line: their seat, what they do this deal, whether they attack, and their pills as `children`. */
export interface LineupRowProps {
  readonly seat: Participant;
  readonly name: string;
  readonly note: string;
  readonly inAttack: boolean;
  readonly children: React.ReactNode;
}

interface SeatWhoProps extends Pick<LineupRowProps, 'seat' | 'name' | 'note'> {
  readonly isStacked: boolean;
}

/**
 * A player's line in « who plays with whom »: the dealer, the cutter and their part, then the pills. The
 * pills are radios and sit in a group named after the player, the only container that holds them: taker
 * and called share every line, so no container spans the lines for one of them.
 */
export function LineupRow({ seat, name, note, inAttack, children }: Readonly<LineupRowProps>): React.JSX.Element {
  const th = useTheme();
  // At larger text sizes every row's buttons go under its name: a short name would keep them beside it, a long one would not.
  const isStacked = useTextScale() !== 'regular';
  const who = <SeatWho seat={seat} name={name} note={note} isStacked={isStacked} />;
  const style: ViewStyle = {
    borderRadius: th.radius.card,
    borderWidth: 1,
    borderColor: inAttack ? th.colors.primary : th.colors.border,
    backgroundColor: inAttack ? th.colors.primaryTint : th.colors.surface,
  };
  if (isStacked) {
    return (
      <Column accessibilityRole="radiogroup" accessibilityLabel={name} gap="xs" paddingY="sm" paddingLeft="md" paddingRight="sm" style={style}>
        <Row align="center" gap="sm">
          {who}
        </Row>
        <Row wrap align="center" justify="flex-end" gap="sm">
          {children}
        </Row>
      </Column>
    );
  }
  return (
    <Row
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      align="center"
      gap="sm"
      paddingY="sm"
      paddingLeft="md"
      paddingRight="sm"
      style={style}
    >
      {who}
      {children}
    </Row>
  );
}

/** The seat's avatar, its name and what it does this deal, whole when nothing stands beside them. */
function SeatWho({ seat, name, note, isStacked }: Readonly<SeatWhoProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <>
      <ParticipantAvatar seat={seat} size={th.size.avatarMd} />
      <View style={{ flex: 1 }}>
        <Body weight="bold" numberOfLines={isStacked ? undefined : 1}>
          {name}
        </Body>
        {note ? (
          <Body size="footnote" muted numberOfLines={isStacked ? undefined : 1}>
            {note}
          </Body>
        ) : null}
      </View>
    </>
  );
}
