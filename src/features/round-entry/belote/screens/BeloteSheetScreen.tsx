import React from 'react';
import { useWindowDimensions } from 'react-native';
import { SUITS } from '@/domain/rulesets/belote/belote';
import { CardPointsCard } from '@/features/round-entry/belote/components/CardPointsCard';
import { CoincheBidCard } from '@/features/round-entry/belote/components/CoincheBidCard';
import { TeamColumn } from '@/features/round-entry/belote/components/TeamColumn';
import { TrumpPicker } from '@/features/round-entry/belote/components/TrumpPicker';
import type { BeloteSheetView } from '@/features/round-entry/belote/hooks/useBeloteSheetScreen';
import { useBeloteSheetScreen } from '@/features/round-entry/belote/hooks/useBeloteSheetScreen';
import type { TeamNameFit } from '@/features/round-entry/belote/utils/teamNameFit';
import { teamNameFit } from '@/features/round-entry/belote/utils/teamNameFit';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

type TeamColumnsProps = Pick<BeloteSheetView, 'columns'>;

interface BeloteTrumpProps {
  readonly sheet: BeloteSheetView;
}

/** Belote and Coinche deal sheet, the two teams face to face: the deal's facts in, both teams' scores out. */
export default function BeloteSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useBeloteSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} message={sheet.message} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={sheet.validateLabel}
      validateReason={sheet.validateReason}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      {sheet.isCoinche ? <CoincheBidCard bid={sheet.bid} trump={sheet.trump} onTrump={sheet.pickTrump} /> : <BeloteTrump sheet={sheet} />}
      {sheet.carried > 0 ? (
        <Body size="small" weight="bold" tone="page">
          {tr.belote.carried(sheet.carried)}
        </Body>
      ) : null}
      <TeamColumns columns={sheet.columns} />
      <CardPointsCard {...sheet.split} />
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}

/** The two teams side by side, or one under the other at the largest text. */
function TeamColumns({ columns }: Readonly<TeamColumnsProps>): React.JSX.Element {
  const tr = useT();
  const nameFit = useTeamNameFit(columns.map(({ name }) => name));
  return (
    <StackingRow accessibilityRole="radiogroup" accessibilityLabel={tr.belote.take} gap="md">
      {columns.map(({ teamId, ...column }) => (
        <TeamColumn key={teamId} {...column} nameFit={nameFit} />
      ))}
    </StackingRow>
  );
}

/** The room the names share in their columns; none once the columns stack, where each has the whole width. */
function useTeamNameFit(names: readonly string[]): TeamNameFit | undefined {
  const th = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const isStacked = useTextScale() === 'largest';
  if (isStacked) return undefined;

  const columnWidthPt = (width - 2 * th.space.lg - th.space.md) / names.length;

  return teamNameFit(names, { widthPt: columnWidthPt - 2 * th.space.md, fontSizePt: th.type.titleMedium, fontScale });
}

/** A Belote deal's trump among the four suits, under the hint on who takes. */
function BeloteTrump({ sheet }: Readonly<BeloteTrumpProps>): React.JSX.Element {
  const tr = useT();
  return (
    <>
      <Body size="small" tone="page" muted>
        {tr.belote.takeHint}
      </Body>
      <FormCard>
        <Title size="titleMedium" accessibilityRole="header">
          {tr.belote.trump}
        </Title>
        <TrumpPicker trumps={SUITS} value={sheet.trump} onChange={sheet.pickTrump} />
      </FormCard>
    </>
  );
}
