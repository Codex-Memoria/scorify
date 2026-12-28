import React from 'react';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { Participant } from '@/domain/game/types';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Title } from '@/ui/typography/Title';

/** The seat of a card and its name, and what goes around them. */
export interface SeatCardProps {
  readonly seat: Participant;
  readonly name: string;
  /** Right after the name: the leader mark, the dealer. */
  readonly badges?: React.ReactNode;
  /** At the end of the band, drawn in the band's ink. */
  readonly renderTrailing: (ink: string) => React.ReactNode;
  readonly footer?: React.ReactNode;
  readonly children?: React.ReactNode;
}

interface SeatCardFooterProps {
  readonly children: React.ReactNode;
}

interface BandProps {
  readonly seat: Participant;
  readonly name: string;
  /** The ink of the band's text. */
  readonly ink: string;
  readonly badges: React.ReactNode;
  readonly trailing: React.ReactNode;
}

/**
 * A seat's card on a round or calculator sheet: a band in the seat's colour with its avatar, name and trailing content,
 * the seat's fields, an optional footer.
 */
export function SeatCard({ seat, name, badges, renderTrailing, footer, children }: Readonly<SeatCardProps>): React.JSX.Element {
  const th = useTheme();
  const band = playerColor(th, seat.color);
  const stacked = useTextScale() !== 'regular';
  const bandProps = { seat, name, ink: band.fg, badges, trailing: renderTrailing(band.fg) };
  return (
    <Card style={{ overflow: 'hidden' }}>
      <Column style={{ minHeight: th.size.control, backgroundColor: band.bg }}>
        {stacked ? <StackedBand {...bandProps} /> : <InlineBand {...bandProps} />}
      </Column>
      {children ? (
        <Column gap="md" padding="md">
          {children}
        </Column>
      ) : null}
      {footer ? <SeatCardFooter>{footer}</SeatCardFooter> : null}
    </Card>
  );
}

/** The band at the regular text size: it wraps rather than truncates, so the name keeps its words whole and the trailing content drops under it. */
function InlineBand({ seat, name, ink, badges, trailing }: Readonly<BandProps>): React.JSX.Element {
  return (
    <Row wrap align="center" columnGap="md" rowGap="xs" paddingY="sm" paddingX="md">
      <Row align="center" gap="md" style={{ flexGrow: 1, flexShrink: 1, flexBasis: 'auto' }}>
        <BandAvatars seat={seat} />
        <Row wrap align="center" columnGap="sm" style={{ flexShrink: 1 }}>
          <SeatName name={name} ink={ink} />
          {badges}
        </Row>
      </Row>
      <Row align="center" justify="flex-end" gap="md" style={{ marginLeft: 'auto' }}>
        {trailing}
      </Row>
    </Row>
  );
}

/** The band from the large text tier on (decision 0014): avatar and name take the whole first line, the badges and trailing content go below. */
function StackedBand({ seat, name, ink, badges, trailing }: Readonly<BandProps>): React.JSX.Element {
  return (
    <Column gap="xs" paddingY="sm" paddingX="md">
      <Row align="center" gap="md">
        <BandAvatars seat={seat} />
        <SeatName name={name} ink={ink} />
      </Row>
      <Row wrap align="center" justify="space-between" columnGap="md" rowGap="xs">
        {badges}
        <Row wrap align="center" justify="flex-end" gap="md" style={{ marginLeft: 'auto' }}>
          {trailing}
        </Row>
      </Row>
    </Column>
  );
}

/** Every sheet shows a seat's avatars the same way, so the card draws them itself. */
function BandAvatars({ seat }: Readonly<Pick<BandProps, 'seat'>>): React.JSX.Element {
  const th = useTheme();
  return <SeatAvatars seat={seat} size={th.size.avatarSm} />;
}

/** The seat's name, wrapped between words and never cut. */
function SeatName({ name, ink }: Readonly<Pick<BandProps, 'name' | 'ink'>>): React.JSX.Element {
  return (
    <Title size="titleMedium" color={ink} accessibilityRole="header" style={{ flexShrink: 1 }}>
      {name}
    </Title>
  );
}

function SeatCardFooter({ children }: Readonly<SeatCardFooterProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row align="center" gap="md" padding="md" style={{ borderTopWidth: 1, borderTopColor: th.colors.border }}>
      {children}
    </Row>
  );
}
