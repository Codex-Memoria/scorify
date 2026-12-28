import React, { useState } from 'react';
import { ChevronDown, ChevronUp, EllipsisVertical } from 'lucide-react-native';
import type { Game, GameRound, Participant } from '@/domain/game/types';
import type { ScoreSheetModel } from '@/features/play/hooks/useScoreSheet';
import { roundMenu } from '@/features/play/utils/roundMenu';
import type { RoundWording } from '@/utils/roundWording';
import { roundWordingOf } from '@/utils/roundWording';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Tappable } from '@/ui/buttons/Tappable';
import { Title } from '@/ui/typography/Title';
import { RoundScore } from './RoundScore';
import { SheetAvatar } from './SheetAvatar';

/** The game and its score sheet: the standings order the seats of each round, and `chooseRoundAction` opens a round's menu. */
export interface RoundsDetailProps {
  readonly game: Game;
  readonly sheet: ScoreSheetModel;
}

interface RoundCardProps {
  readonly round: GameRound;
  readonly seats: readonly Participant[];
  readonly wording: RoundWording;
  /** Opens the round's menu; undefined on a read-only sheet. */
  readonly onPress: (() => void) | undefined;
}

type RoundTitleProps = Pick<RoundCardProps, 'round' | 'wording' | 'onPress'>;

interface RoundLineProps {
  readonly seat: Participant;
  readonly round: GameRound;
  readonly wording: RoundWording;
}

/** « Détail des 6 tours »: a button that opens the rounds, the latest first, each with its menu to edit or delete it. */
export function RoundsDetail({ game, sheet }: Readonly<RoundsDetailProps>): React.JSX.Element {
  const th = useTheme();
  const wording = roundWordingOf(useT(), game.rulesSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const Chevron = isOpen ? ChevronUp : ChevronDown;
  const latestFirst = [...game.rounds].reverse();
  const seats = sheet.standings.map(({ row }) => row.participant);
  return (
    <>
      <Card
        onPress={() => setIsOpen(!isOpen)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={wording.detail(game.rounds.length)}
      >
        <Row align="center" justify="space-between" gap="md" paddingX="lg" paddingY="md" style={{ minHeight: th.size.touch }}>
          <Body weight="bold" style={{ flex: 1 }}>
            {wording.detail(game.rounds.length)}
          </Body>
          <Chevron size={th.size.iconMd} color={th.colors.accent} strokeWidth={th.stroke.bold} />
        </Row>
      </Card>
      {isOpen
        ? latestFirst.map((round) => (
            <RoundCard key={round.index} round={round} seats={seats} wording={wording} onPress={roundMenu(sheet.chooseRoundAction, round.index)} />
          ))
        : null}
    </>
  );
}

function RoundCard({ round, seats, wording, onPress }: Readonly<RoundCardProps>): React.JSX.Element {
  return (
    <Card style={{ overflow: 'hidden' }}>
      <RoundTitle round={round} wording={wording} onPress={onPress} />
      <Column>
        {seats.map((seat) => (
          <RoundLine key={seat.id} seat={seat} round={round} wording={wording} />
        ))}
      </Column>
    </Card>
  );
}

/** « Tour 3 », which opens the round's menu where the sheet allows correcting it. */
function RoundTitle({ round, wording, onPress }: Readonly<RoundTitleProps>): React.JSX.Element {
  const th = useTheme();
  const title = (
    <Row align="center" justify="space-between" gap="md" paddingX="lg" style={{ minHeight: th.size.touch }}>
      <Title size="title" accessibilityRole="header">
        {wording.title(round.index)}
      </Title>
      {onPress ? <EllipsisVertical size={th.size.iconMd} color={th.colors.textMuted} strokeWidth={th.stroke.regular} /> : null}
    </Row>
  );
  if (!onPress) return title;
  return (
    <Tappable onPress={onPress} accessibilityRole="button" accessibilityLabel={wording.actionsA11y(round.index)}>
      {title}
    </Tappable>
  );
}

function RoundLine({ seat, round, wording }: Readonly<RoundLineProps>): React.JSX.Element {
  const th = useTheme();
  const seatName = useParticipantName()(seat);
  const value = round.scores[seat.id] ?? 0;
  const scoreText = wording.scoreText(value);
  return (
    <Row
      accessible
      accessibilityLabel={wording.cellA11y(seatName, round.index, value)}
      align="center"
      gap="md"
      paddingX="lg"
      paddingY="sm"
      style={{ borderTopWidth: 1, borderTopColor: th.colors.border }}
    >
      <SheetAvatar seat={seat} deals={false} />
      <Body weight="semi" style={{ flex: 1 }}>
        {seatName}
      </Body>
      {scoreText === undefined ? <RoundScore value={value} /> : <Body weight="bold">{scoreText}</Body>}
    </Row>
  );
}
