import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { SeatAvatars } from '@/components/SeatAvatars';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { MolkkyStandings } from '@/features/round-entry/molkky/components/MolkkyStandings';
import { PinPad } from '@/features/round-entry/molkky/components/PinPad';
import type { MolkkySheet } from '@/features/round-entry/molkky/hooks/useMolkkySheetScreen';
import { useMolkkySheetScreen } from '@/features/round-entry/molkky/hooks/useMolkkySheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { Column } from '@/ui/layout/Column';
import { FlexBox } from '@/ui/layout/FlexBox';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

interface ThrowCardProps {
  readonly sheet: MolkkySheet;
}

/** Holds « +12 » at 34 pt, so the texts beside it do not move as pins fall. */
const THROW_POINTS_WIDTH_PT = 64;

/** Mölkky throw sheet: the pins that fell in, the thrower's new score out, one throw after another. */
export default function MolkkySheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useMolkkySheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.molkky.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.recordThrow}
    >
      <ThrowCard sheet={sheet} />
      <MolkkyStandings rows={sheet.standings} />
    </DealSheet>
  );
}

/** The thrower, the pins to tap, what the throw comes to, and the miss. */
function ThrowCard({ sheet }: Readonly<ThrowCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const isStacked = useTextScale() === 'largest';
  useAnnounce([sheet.throwText, sheet.pinsText].join(', '));
  return (
    <FormCard>
      {/* Beside a team's avatars, the largest text runs a long name out of the card. */}
      <FlexBox direction={isStacked ? 'column' : 'row'} align={isStacked ? undefined : 'center'} gap="md">
        <SeatAvatars seat={sheet.thrower} size={th.size.avatarMd} />
        <Title size="titleMedium" accessibilityRole="header" style={{ flexShrink: 1 }}>
          {tr.molkky.throwOf(sheet.throwerName)}
        </Title>
      </FlexBox>
      <Body size="small" muted>
        {tr.molkky.pinsHint}
      </Body>
      <PinPad fallenPins={sheet.fallenPins} disabled={sheet.isOver} onToggle={sheet.togglePin} />
      <Row accessibilityLiveRegion="polite" align="center" gap="md">
        <Score size="largeTitle" style={{ minWidth: THROW_POINTS_WIDTH_PT, textAlign: 'center' }}>
          {sheet.throwText}
        </Score>
        <Column flex={1}>
          <Body weight="bold">{sheet.pinsText}</Body>
          <Body size="footnote" muted>
            {sheet.note}
          </Body>
        </Column>
      </Row>
      <Button label={tr.molkky.miss} variant="secondary" onPress={sheet.recordMiss} disabled={!sheet.canMiss} />
    </FormCard>
  );
}
