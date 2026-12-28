import React from 'react';
import { View } from 'react-native';
import type { Participant } from '@/domain/game/types';
import { Verdict } from '@/components/Verdict';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { tintedFrame } from '@/ui/forms/optionFrame';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Title } from '@/ui/typography/Title';

/** The seats to draw from, the highlight's place, and the seat drawn. */
export interface SeatDrawCardProps {
  readonly seats: readonly Participant[];
  readonly highlight: number | undefined;
  readonly drawn: number | undefined;
  readonly starter: Participant | undefined;
}

interface DrawSeatProps {
  readonly seat: Participant;
  readonly lit: boolean;
  readonly drawn: boolean;
}

/** The highlight grows a little on its seat, a little more once that seat is drawn. */
const LIT_SCALE = 1.02;
const DRAWN_SCALE = 1.04;

/** The seat draw: the game's seats, lit in turn as the draw laps them, and who starts. */
export function SeatDrawCard({ seats, highlight, drawn, starter }: Readonly<SeatDrawCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  return (
    <Card style={{ gap: th.space.md, padding: th.space.lg }}>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.whoStarts.modeDraw}
      </Title>
      <Body size="small" muted>
        {tr.whoStarts.drawHint}
      </Body>
      {seats.map((p, i) => (
        <DrawSeat key={p.id} seat={p} lit={highlight === i} drawn={drawn === i} />
      ))}
      <Verdict
        text={starter ? tr.whoStarts.starts(name(starter)) : tr.whoStarts.drawTap}
        color={starter ? th.colors.successText : th.colors.textMuted}
      />
    </Card>
  );
}

function DrawSeat({ seat, lit, drawn }: Readonly<DrawSeatProps>): React.JSX.Element {
  const th = useTheme();
  const name = useParticipantName();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        paddingVertical: th.space.sm,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.card,
        ...tintedFrame(th, lit),
        transform: lit ? [{ scale: drawn ? DRAWN_SCALE : LIT_SCALE }] : [],
      }}
    >
      <ParticipantAvatar seat={seat} size={th.size.avatarMd} />
      <Body weight="bold">{name(seat)}</Body>
    </View>
  );
}
