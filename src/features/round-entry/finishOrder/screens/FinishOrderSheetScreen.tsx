import React from 'react';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { PlacedSeatRow } from '@/features/round-entry/finishOrder/components/PlacedSeatRow';
import { WaitingSeatButton } from '@/features/round-entry/finishOrder/components/WaitingSeatButton';
import type { FinishOrderSheet } from '@/features/round-entry/finishOrder/hooks/useFinishOrderSheetScreen';
import { useFinishOrderSheetScreen } from '@/features/round-entry/finishOrder/hooks/useFinishOrderSheetScreen';
import { useT } from '@/i18n';
import { SharedPresses } from '@/ui/buttons/SharedPresses';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** A card of the sheet: its title, then the seats it lists. */
interface SeatsCardProps {
  readonly title: string;
  readonly children: React.ReactNode;
}

/** The finish order: the players tapped in the order they finish, ties allowed, the game ending with the last one placed. */
export default function FinishOrderSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useFinishOrderSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} counting="finishOrder" onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      title={sheet.title}
      validateLabel={sheet.validateLabel}
      canValidate
      saving={sheet.saving}
      onValidate={sheet.validate}
      validateReason={sheet.validateReason}
    >
      <Body size="body" tone="page" muted>
        {tr.finishOrder.hint}
      </Body>
      {/* Placing a seat moves the lists: another one, the tie or a way back slides under the finger. */}
      <SharedPresses>
        {sheet.placed.length > 0 ? <PlacedCard placed={sheet.placed} /> : null}
        {sheet.waiting.length > 0 ? <WaitingCard waiting={sheet.waiting} tie={sheet.tie} /> : null}
      </SharedPresses>
    </DealSheet>
  );
}

/** The seats placed, from first to last. */
function PlacedCard({ placed }: Readonly<Pick<FinishOrderSheet, 'placed'>>): React.JSX.Element {
  const tr = useT();
  return (
    <SeatsCard title={tr.finishOrder.placedTitle}>
      {placed.map((row) => (
        <PlacedSeatRow key={row.seat.id} placed={row} />
      ))}
    </SeatsCard>
  );
}

/** The seats still in play, and the choice to tie the next one tapped with the last placed. */
function WaitingCard({ waiting, tie }: Readonly<Pick<FinishOrderSheet, 'waiting' | 'tie'>>): React.JSX.Element {
  const tr = useT();
  return (
    <SeatsCard title={tr.finishOrder.waitingTitle}>
      {tie ? <OptionSwitch label={tie.label} isOn={tie.isOn} onPress={tie.toggle} /> : null}
      {waiting.map((seat) => (
        <WaitingSeatButton key={seat.seat.id} waiting={seat} />
      ))}
    </SeatsCard>
  );
}

function SeatsCard({ title, children }: Readonly<SeatsCardProps>): React.JSX.Element {
  return (
    <FormCard gap="sm">
      <Title size="titleMedium" accessibilityRole="header">
        {title}
      </Title>
      {children}
    </FormCard>
  );
}
