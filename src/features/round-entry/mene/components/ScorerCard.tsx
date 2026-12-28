import React from 'react';
import { View } from 'react-native';
import type { MeneGame } from '@/domain/rulesets/mene/mene';
import { FormCard } from '@/features/round-entry/components/FormCard';
import type { MeneSheetView, MeneTeam } from '@/features/round-entry/mene/hooks/useMeneSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Row } from '@/ui/layout/Row';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The sheet's choice of scorer and points, from its hook. */
export interface ScorerCardProps {
  readonly sheet: MeneSheetView;
}

interface TeamOptionProps {
  readonly team: MeneTeam;
  readonly isChosen: boolean;
  readonly onPress: () => void;
}

interface PointsOptionProps {
  readonly points: number;
  readonly kind: MeneGame;
  readonly isChosen: boolean;
  readonly onPress: () => void;
}

/** The team's colour as a thick stripe under its name. */
const TEAM_STRIPE_WIDTH_PT = 5;
/** A 14 % basis puts six boules on a row, a 22 % one four palets on each of two. */
const POINTS_BASIS: Readonly<Record<MeneGame, `${number}%`>> = { petanque: '14%', palet: '22%' };

/** Who scored the mène and how many, and what validating it does. */
export function ScorerCard({ sheet }: Readonly<ScorerCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  useAnnounce(sheet.preview);
  const scored = sheet.canValidate;
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.mene.scorer}
      </Title>
      <Body size="body" muted>
        {sheet.kind === 'palet' ? tr.mene.helpPalet : tr.mene.helpPetanque}
      </Body>
      <StackingRow accessibilityRole="radiogroup" accessibilityLabel={tr.mene.scorer} gap="sm">
        {sheet.teams.map((team) => (
          <TeamOption
            key={team.participant.id}
            team={team}
            isChosen={team.participant.id === sheet.scorerId}
            onPress={() => sheet.pickScorer(team.participant.id)}
          />
        ))}
      </StackingRow>
      <Row accessibilityRole="radiogroup" accessibilityLabel={tr.mene.pointsScored} wrap gap="xs">
        {Array.from({ length: sheet.maxPoints }, (_, i) => i + 1).map((n) => (
          <PointsOption key={n} points={n} kind={sheet.kind} isChosen={n === sheet.points} onPress={() => sheet.pickPoints(n)} />
        ))}
      </Row>
      <View
        style={{
          paddingVertical: th.space.md,
          paddingHorizontal: th.space.md,
          borderRadius: th.radius.control,
          backgroundColor: th.colors.surfaceAlt,
        }}
      >
        <Body size="body" weight={scored ? 'bold' : 'regular'} accessibilityLiveRegion="polite">
          {sheet.preview}
        </Body>
      </View>
    </FormCard>
  );
}

function TeamOption({ team, isChosen, onPress }: Readonly<TeamOptionProps>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, isChosen);
  const isStacked = useTextScale() === 'largest';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={team.name}
      accessibilityState={{ checked: isChosen }}
      style={{
        flex: isStacked ? undefined : 1,
        minHeight: th.size.control,
        alignItems: 'center',
        justifyContent: 'center',
        padding: th.space.sm,
        borderRadius: th.radius.card,
        ...look.frame,
        borderBottomWidth: TEAM_STRIPE_WIDTH_PT,
        borderBottomColor: playerColor(th, team.participant.color).bg,
      }}
    >
      <Body weight="bold" color={look.ink} style={{ textAlign: 'center' }}>
        {team.name}
      </Body>
    </Pressable>
  );
}

function PointsOption({ points, kind, isChosen, onPress }: Readonly<PointsOptionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const countLabel = kind === 'palet' ? tr.mene.countPalet : tr.mene.countPetanque;
  const look = optionFrame(th, isChosen);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={countLabel(points)}
      accessibilityState={{ checked: isChosen }}
      style={{
        flexBasis: POINTS_BASIS[kind],
        flexGrow: 1,
        minHeight: th.size.control,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.card,
        ...look.frame,
      }}
    >
      <Score size="title" bold={isChosen} color={look.ink}>
        {String(points)}
      </Score>
    </Pressable>
  );
}
