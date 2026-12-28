import React from 'react';
import type { FlipSide } from '@/domain/rulesets/uno/uno';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { UnoSeatCard } from '@/features/round-entry/uno/components/UnoSeatCard';
import { useUnoSheetScreen } from '@/features/round-entry/uno/hooks/useUnoSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Segmented } from '@/ui/forms/Segmented';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

interface FlipSidePickerProps {
  readonly side: FlipSide;
  readonly onFlipTo: (side: FlipSide) => void;
}

/** Uno and Uno Flip round sheet: who went out and the cards left in the other hands in, each player's score out. */
export default function UnoSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useUnoSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.uno.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <Body size="small" tone="page" muted>
        {sheet.hint}
      </Body>
      {sheet.side ? <FlipSidePicker side={sheet.side} onFlipTo={sheet.flipTo} /> : null}
      {/* Mapped, not a FlatList: a list nested in DealSheet's ScrollView would not virtualize. */}
      {/* One player goes out: the « A fini ? » pills of all the cards are the options of one choice. */}
      <Column accessibilityRole="radiogroup" accessibilityLabel={tr.uno.finishedAsk} gap="lg">
        {sheet.seats.map((entry) => (
          <UnoSeatCard
            key={entry.seat.id}
            entry={entry}
            scoring={sheet.scoring}
            side={sheet.side}
            deck={sheet.deck}
            onPickOut={() => sheet.pickOut(entry.seat.id)}
            onAdd={(card) => sheet.addCard(entry.seat.id, card)}
            onRemove={(index) => sheet.removeCard(entry.seat.id, index)}
          />
        ))}
      </Column>
    </DealSheet>
  );
}

/** The Uno Flip side in play, which sets the cards on offer and their points. */
function FlipSidePicker({ side, onFlipTo }: Readonly<FlipSidePickerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Label color={th.colors.textMuted}>{tr.uno.flipSide}</Label>
      <Segmented<FlipSide>
        label={tr.uno.flipSide}
        options={[
          { value: 'light', label: tr.uno.flipLight },
          { value: 'dark', label: tr.uno.flipDark },
        ]}
        value={side}
        onChange={onFlipTo}
      />
    </FormCard>
  );
}
