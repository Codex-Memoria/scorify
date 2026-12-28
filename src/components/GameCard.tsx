import React from 'react';
import { View } from 'react-native';
import type { GameFact } from '@/utils/gameCard';
import { gameCardLine } from '@/utils/gameCard';
import type { GameBadge } from '@/utils/ruleLabels';
import { useTheme } from '@/theme/ThemeProvider';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { Tappable } from '@/ui/buttons/Tappable';
import { Chip } from '@/ui/display/Chip';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** What a game card shows, and what tapping it does. */
export interface GameCardProps {
  readonly name: string;
  readonly badge: GameBadge;
  /** What the meta line starts with: the category, or a note such as an incomplete sheet; none for a game of one's own. */
  readonly lead: string | undefined;
  readonly facts: readonly GameFact[];
  /** A chip after the facts, such as a saved game's own rules. */
  readonly rules?: string | undefined;
  /** Beside the name, such as the games played; under it at larger text sizes. */
  readonly aside?: string | undefined;
  readonly onPress: () => void;
  readonly accessibilityLabel: string;
}

interface StackedProps {
  /** Whether the text size is large enough to put the side items under the text. */
  readonly isStacked: boolean;
}

type CardTextProps = Pick<GameCardProps, 'name' | 'lead' | 'facts' | 'rules' | 'aside'> & StackedProps;

type NameLineProps = Pick<GameCardProps, 'name' | 'aside'> & StackedProps;

interface BadgeProps {
  readonly badge: GameBadge;
}

/**
 * A game as the games list shows it, in either of its sections (decision 0021): its badge, its
 * name, then one line of its category, players, playing time and age.
 */
export function GameCard({ name, badge, lead, facts, rules, aside, onPress, accessibilityLabel }: Readonly<GameCardProps>): React.JSX.Element {
  const th = useTheme();
  // At larger text sizes the column beside the badge is too narrow for a side item: it goes under the text.
  const isStacked = useTextScale() !== 'regular';
  // A button is read whole: the details follow its name as its value, the name alone being what voice control says.
  const details = [lead, ...facts.map((fact) => fact.a11y), rules].filter(Boolean).join(', ');
  return (
    <Card>
      <Tappable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: details }}
        style={{ flexDirection: 'row', alignItems: 'flex-start', gap: th.space.md, padding: th.space.md }}
      >
        <Badge badge={badge} />
        <CardText name={name} lead={lead} facts={facts} rules={rules} aside={aside} isStacked={isStacked} />
      </Tappable>
    </Card>
  );
}

/** The name and its aside, the one meta line that wraps, then the rules. */
function CardText({ name, lead, facts, rules, aside, isStacked }: Readonly<CardTextProps>): React.JSX.Element {
  const meta = gameCardLine(lead, facts);
  return (
    <Column flex={1} gap="xxs">
      <NameLine name={name} aside={aside} isStacked={isStacked} />
      <Body size="footnote" muted>
        {meta}
      </Body>
      {rules ? (
        <Row>
          <Chip label={rules} />
        </Row>
      ) : null}
    </Column>
  );
}

/** The name, with its aside on its right, or under it when stacked. */
function NameLine({ name, aside, isStacked }: Readonly<NameLineProps>): React.JSX.Element {
  const asideText = aside ? (
    <Body size="small" muted>
      {aside}
    </Body>
  ) : null;
  if (isStacked) {
    return (
      <Column gap="xxs">
        <Body size="lead" weight="bold">
          {name}
        </Body>
        {asideText}
      </Column>
    );
  }
  return (
    <Row justify="space-between" align="baseline" gap="sm">
      <Body size="lead" weight="bold" style={{ flexShrink: 1 }}>
        {name}
      </Body>
      {asideText}
    </Row>
  );
}

/** The game's initials on its tint. */
function Badge({ badge }: Readonly<BadgeProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        width: th.size.avatarLg,
        height: th.size.avatarLg,
        borderRadius: th.radius.control,
        backgroundColor: badge.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Title size="lead" color={badge.fg} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {badge.text}
      </Title>
    </View>
  );
}
