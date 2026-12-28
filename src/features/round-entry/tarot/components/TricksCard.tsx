import React from 'react';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { QuickBar } from '@/features/round-entry/components/QuickBar';
import { ScoreInput } from '@/features/round-entry/components/ScoreInput';
import type { TarotTricksView } from '@/features/round-entry/tarot/utils/tarotSheet';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';
import { OudlerCards } from './OudlerCards';
import { PointsGauge } from './PointsGauge';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The attack's tricks the sheet's hook derives. */
export interface TricksCardProps {
  readonly tricks: TarotTricksView;
}

/** Fits « 90,5 » at the field's `largeTitle` size. */
const FIELD_WIDTH_PT = 110;
const QUICK_STEPS: readonly number[] = [0.5, 1, 5];

/** The attack's tricks: its oudlers, its points typed or stepped by halves, and whether they make the contract. */
export function TricksCard({ tricks }: Readonly<TricksCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  useAnnounce(tricks.outcome);
  return (
    <FormCard>
      <Row wrap align="baseline" gap="sm">
        <Title size="titleMedium" accessibilityRole="header" style={{ flexGrow: 1 }}>
          {tr.tarot.attackTricks}
        </Title>
        <Body size="small" weight="bold" muted>
          {tr.tarot.boutsNeeded(tricks.oudlers.size, tricks.needed)}
        </Body>
      </Row>
      <OudlerCards held={tricks.oudlers} onToggle={tricks.toggleOudler} />
      <Row wrap align="baseline" justify="space-between" columnGap="sm">
        <Label color={th.colors.textMuted}>{tr.tarot.points}</Label>
        <Body size="small" muted>
          {tr.tarot.defensePoints(tricks.defensePoints)}
        </Body>
      </Row>
      <Row justify="center">
        <ScoreInput
          value={tricks.pointsText}
          onChangeText={tricks.typePoints}
          onEndEditing={tricks.settlePoints}
          keyboardType="decimal-pad"
          label={tr.tarot.points}
          widthPt={FIELD_WIDTH_PT}
          size="largeTitle"
        />
      </Row>
      <QuickBar steps={QUICK_STEPS} name={tr.tarot.attackName} onAdd={tricks.addPoints} />
      <PointsGauge points={tricks.points} needed={tricks.needed} made={tricks.made} />
      <Body weight="bold" color={tricks.made ? th.colors.successText : th.colors.danger} accessibilityLiveRegion="polite">
        {tricks.outcome}
      </Body>
    </FormCard>
  );
}
