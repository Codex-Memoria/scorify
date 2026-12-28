import React from 'react';
import { View } from 'react-native';
import { FormCard } from '@/features/round-entry/components/FormCard';
import type { TarotLine, TarotLineupView } from '@/features/round-entry/tarot/utils/tarotSheet';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';
import { LineupRow } from './LineupRow';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { SeatPill } from './SeatPill';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The line-up the sheet's hook derives. */
export interface LineupCardProps {
  readonly lineup: TarotLineupView;
}

interface LineupLineProps {
  readonly line: TarotLine;
  readonly canCall: boolean;
  readonly dispatch: TarotLineupView['dispatch'];
}

interface SideBoxProps {
  readonly label: string;
  readonly names: readonly string[];
  readonly separator: string;
}

/** « Who plays with whom »: who deals, each player's line with its pills, and the two sides. */
export function LineupCard({ lineup }: Readonly<LineupCardProps>): React.JSX.Element {
  const tr = useT();
  useAnnounce(lineup.prompt);
  const { dispatch } = lineup;
  return (
    <FormCard>
      <DealerLine lineup={lineup} />
      <Title size="titleMedium" accessibilityRole="header">
        {tr.tarot.whoWithWhom}
      </Title>
      <Body size="small" muted accessibilityLiveRegion="polite">
        {lineup.prompt}
      </Body>
      {lineup.lines.map((line) => (
        <LineupLine key={line.seat.id} line={line} canCall={lineup.canCall} dispatch={dispatch} />
      ))}
      {lineup.canCall ? (
        <OptionSwitch label={tr.tarot.selfCalled} isOn={lineup.selfCalled} onPress={() => dispatch({ type: 'toggleSelfCalled' })} />
      ) : null}
      <StackingRow gap="sm">
        <SideBox label={tr.tarot.attack} names={lineup.attack} separator=" + " />
        <SideBox label={tr.tarot.defense} names={lineup.defense} separator=", " />
      </StackingRow>
    </FormCard>
  );
}

/** Who deals and cuts this deal, and who deals the next; nothing when the game turns no dealer. */
function DealerLine({ lineup }: Readonly<LineupCardProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  if (!lineup.dealer) return null;
  return (
    <Row wrap columnGap="md" rowGap="xxs">
      <Body size="footnote" muted>
        {tr.common.labelPrefix(tr.tarot.deals)}
        <Body size="footnote" weight="bold" color={th.colors.text}>
          {lineup.dealer}
        </Body>
      </Body>
      {lineup.cutter ? (
        <Body size="footnote" muted>
          {tr.common.labelPrefix(tr.tarot.cuts)}
          <Body size="footnote" weight="bold" color={th.colors.text}>
            {lineup.cutter}
          </Body>
        </Body>
      ) : null}
      {lineup.nextDealer ? (
        <Body size="footnote" muted>
          {tr.tarot.nextDealer(lineup.nextDealer)}
        </Body>
      ) : null}
    </Row>
  );
}

function LineupLine({ line, canCall, dispatch }: Readonly<LineupLineProps>): React.JSX.Element {
  const tr = useT();
  const seatId = line.seat.id;
  return (
    <LineupRow seat={line.seat} name={line.name} note={line.note} inAttack={line.inAttack}>
      <SeatPill
        label={tr.tarot.takes}
        a11yLabel={tr.tarot.takesA11y(line.name)}
        isOn={line.isTaker}
        onPress={() => dispatch({ type: 'take', seatId })}
      />
      {canCall ? (
        <SeatPill
          label={tr.tarot.called}
          a11yLabel={tr.tarot.calledA11y(line.name)}
          isOn={line.isCalled}
          disabled={!line.callable}
          onPress={() => dispatch({ type: 'call', seatId })}
        />
      ) : null}
    </LineupRow>
  );
}

function SideBox({ label, names, separator }: Readonly<SideBoxProps>): React.JSX.Element {
  const th = useTheme();
  const isStacked = useTextScale() === 'largest';
  return (
    <View
      style={{
        flex: isStacked ? undefined : 1,
        gap: th.space.xxs,
        padding: th.space.md,
        borderRadius: th.radius.control,
        backgroundColor: th.colors.surfaceAlt,
      }}
    >
      <Label color={th.colors.textMuted}>{label}</Label>
      <Body size="small" weight="bold">
        {names.length ? names.join(separator) : '—'}
      </Body>
    </View>
  );
}
