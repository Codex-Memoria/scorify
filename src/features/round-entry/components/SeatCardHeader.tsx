import React from 'react';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { Participant } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** Whose card it is, and their total where the card shows it at its head. */
export interface SeatCardHeaderProps {
  readonly seat: Participant;
  readonly name: string;
  readonly total?: number;
}

/** The head of a seat's page: who, then their total. */
export function SeatCardHeader({ seat, name, total }: Readonly<SeatCardHeaderProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row wrap align="center" gap="md" paddingY="sm">
      {/* One item of the wrapping row, so that a long name wraps beside the avatars and only the total goes under. */}
      <Row align="center" gap="md" style={{ flexGrow: 1, flexShrink: 1 }}>
        <SeatAvatars seat={seat} size={th.size.avatarSm} />
        <Body size="callout" weight="bold" accessibilityRole="header" style={{ flexShrink: 1 }}>
          {name}
        </Body>
      </Row>
      {total === undefined ? null : <SeatTotal name={name} total={total} />}
    </Row>
  );
}

function SeatTotal({ name, total }: Readonly<{ name: string; total: number }>): React.JSX.Element {
  const tr = useT();
  const text = tr.format.score(total);
  return (
    <Title size="titleMedium" accessibilityLabel={tr.common.labelled(name, text)} style={{ marginLeft: 'auto' }}>
      {text}
    </Title>
  );
}
