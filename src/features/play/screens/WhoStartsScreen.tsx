import React from 'react';
import { CoinTossCard } from '@/features/play/components/CoinTossCard';
import { MissingGameSheet } from '@/features/play/components/MissingGameSheet';
import { SeatDrawCard } from '@/features/play/components/SeatDrawCard';
import { useWhoStartsScreen } from '@/features/play/hooks/useWhoStartsScreen';
import type { WhoStartsMode } from '@/features/play/utils/whoStartsReducer';
import { useT } from '@/i18n';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import { Screen } from '@/ui/layout/Screen';
import { Segmented } from '@/ui/forms/Segmented';
import { SheetHeader } from '@/ui/layout/SheetHeader';

/** Who starts the game: a coin toss, or a player drawn at random among the game's seats. */
export default function WhoStartsScreen(): React.JSX.Element {
  const tr = useT();
  const screen = useWhoStartsScreen();
  if (screen.kind === 'missing') return <MissingGameSheet title={tr.whoStarts.title} onClose={screen.close} />;
  const { state } = screen;
  return (
    <Screen
      scroll
      padding="lg"
      gap="lg"
      header={<SheetHeader title={tr.whoStarts.title} action={tr.common.close} onAction={screen.close} tone="hero" />}
      footer={
        <ButtonBar label={screen.actionLabel} disabled={state.busy} onPress={screen.tossOrDraw} paddingTop="md" paddingX="lg" paddingBottom="md" />
      }
    >
      <Segmented<WhoStartsMode>
        label={tr.whoStarts.title}
        options={[
          { value: 'coin', label: tr.whoStarts.modeCoin },
          { value: 'draw', label: tr.whoStarts.modeDraw },
        ]}
        value={state.mode}
        onChange={screen.chooseMode}
      />
      {state.mode === 'coin' ? (
        <CoinTossCard
          coin={state.coin}
          call={state.call}
          busy={state.busy}
          verdict={screen.verdict}
          coinStyle={screen.coinStyle}
          onToss={screen.tossOrDraw}
          onCall={screen.toggleCall}
        />
      ) : (
        <SeatDrawCard seats={screen.seats} highlight={state.highlight} drawn={state.drawn} starter={screen.starter} />
      )}
    </Screen>
  );
}
