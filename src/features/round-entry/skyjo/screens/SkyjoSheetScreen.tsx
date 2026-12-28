import React from 'react';
import { Trophy } from 'lucide-react-native';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { SkyjoSeatCard } from '@/features/round-entry/skyjo/components/SkyjoSeatCard';
import { useSkyjoSheetScreen } from '@/features/round-entry/skyjo/hooks/useSkyjoSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Banner } from '@/ui/feedback/Banner';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';

/** Skyjo round sheet: each grid, card by card or as a total, and who ended the round in; the round scores out. */
export default function SkyjoSheetScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const sheet = useSkyjoSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;

  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.skyjo.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <Body size="small" tone="page" muted>
        {tr.skyjo.hint}
      </Body>
      {sheet.gameOverText ? (
        <Banner tone="dark" icon={<Trophy size={th.size.iconMd} color={th.colors.stage.highlight} />} label={sheet.gameOverText}>
          {sheet.gameOverText}
        </Banner>
      ) : null}
      {/* Mapped, not a FlatList: a list nested in DealSheet's ScrollView would not virtualize. */}
      {/* One player ends the round: the « A fini ? » pills of all the cards are the options of one choice. */}
      <Column accessibilityRole="radiogroup" accessibilityLabel={tr.skyjo.finishedAsk} gap="lg">
        {sheet.seats.map((entry) => (
          <SkyjoSeatCard key={entry.seat.id} entry={entry} step={sheet.step} quickButtons={sheet.quickButtons} dispatch={sheet.dispatch} />
        ))}
      </Column>
      {sheet.notice ? <DealVerdict text={sheet.notice.text} tone={sheet.notice.tone} /> : null}
    </DealSheet>
  );
}
