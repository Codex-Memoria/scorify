import React from 'react';
import { View } from 'react-native';
import { BandButton } from '@/features/round-entry/components/BandButton';
import { ScoreInput } from '@/features/round-entry/components/ScoreInput';
import { ScoreStepper } from '@/features/round-entry/components/ScoreStepper';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { SeatScoreFooter } from '@/features/round-entry/components/SeatScoreFooter';
import { scoreHint } from '@/features/round-entry/utils/scoreGuidance';
import { SkyjoGridInput } from '@/features/round-entry/skyjo/components/SkyjoGridInput';
import type { GridEntryMode, SkyjoSheetAction } from '@/features/round-entry/skyjo/utils/skyjoSheetReducer';
import type { SkyjoSeat } from '@/features/round-entry/skyjo/hooks/useSkyjoSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { numberKeyboard } from '@/ui/forms/numberKeyboard';
import { Segmented } from '@/ui/forms/Segmented';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** A player's round as entered, the step of a total's buttons, whether it has quick buttons, and where the controls send their actions. */
export interface SkyjoSeatCardProps {
  readonly entry: SkyjoSeat;
  readonly step: number;
  readonly quickButtons: boolean;
  readonly dispatch: (action: SkyjoSheetAction) => void;
}

interface FinisherBandProps {
  readonly entry: SkyjoSeat;
  readonly onToggleFinisher: () => void;
}

interface DoubledNoteProps {
  readonly name: string;
}

/** Fits « −24 » and « 144 » in the heading size of a typed total. */
const TOTAL_INPUT_WIDTH_PT = 96;

/** A player's card: their total and « A fini ? » in the band, the grid or the total, and the round's score below. */
export function SkyjoSeatCard({ entry, step, quickButtons, dispatch }: Readonly<SkyjoSeatCardProps>): React.JSX.Element {
  const tr = useT();
  const participantId = entry.seat.id;
  return (
    <SeatCard
      name={entry.name}
      seat={entry.seat}
      renderTrailing={bandOf(entry, () => dispatch({ type: 'toggleFinisher', participantId }))}
      footer={<SeatScoreFooter text={`${entry.before} → ${entry.before + (entry.score ?? 0)}`} score={entry.score} />}
    >
      <Segmented<GridEntryMode>
        label={tr.template.entry}
        options={[
          { value: 'grid', label: tr.skyjo.byGrid },
          { value: 'total', label: tr.skyjo.byTotal },
        ]}
        value={entry.mode}
        onChange={(mode) => dispatch({ type: 'pickMode', participantId, mode })}
      />
      {entry.mode === 'grid' ? (
        <GridEntry entry={entry} dispatch={dispatch} />
      ) : (
        <TotalEntry entry={entry} step={step} quickButtons={quickButtons} dispatch={dispatch} />
      )}
      {entry.isDoubled ? <DoubledNote name={entry.name} /> : null}
    </SeatCard>
  );
}

/** SeatCard's trailing slot is a function of its band's ink; the band ignores it and draws on the surface. */
function bandOf(entry: SkyjoSeat, onToggleFinisher: () => void): () => React.JSX.Element {
  return function band() {
    return <FinisherBand entry={entry} onToggleFinisher={onToggleFinisher} />;
  };
}

function FinisherBand({ entry, onToggleFinisher }: Readonly<FinisherBandProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = entry.isFinisher ? tr.skyjo.finished : tr.skyjo.finishedAsk;
  return (
    <>
      <View
        style={{
          minWidth: th.size.touch,
          paddingVertical: th.space.xxs,
          paddingHorizontal: th.space.md,
          borderRadius: th.radius.pill,
          backgroundColor: th.colors.surface,
        }}
      >
        <Score size="title" style={{ textAlign: 'center' }}>
          {String(entry.total)}
        </Score>
      </View>
      <BandButton label={label} name={entry.name} isOn={entry.isFinisher} onPress={onToggleFinisher} />
    </>
  );
}

function GridEntry({ entry, dispatch }: Readonly<Pick<SkyjoSeatCardProps, 'entry' | 'dispatch'>>): React.JSX.Element {
  return (
    <SkyjoGridInput
      who={entry.name}
      grid={entry.grid}
      editing={entry.editingIndex}
      onSelect={(index) => dispatch({ type: 'selectCard', card: { participantId: entry.seat.id, index } })}
      onPut={(value) => dispatch({ type: 'putCard', value })}
      onDone={() => dispatch({ type: 'closeKeypad' })}
    />
  );
}

function TotalEntry({ entry, step, quickButtons, dispatch }: Readonly<SkyjoSeatCardProps>): React.JSX.Element {
  const tr = useT();
  const participantId = entry.seat.id;
  return (
    <Column gap="md">
      <ScoreStepper
        name={entry.name}
        step={step}
        quickButtons={quickButtons}
        onAdd={(delta) => dispatch({ type: 'stepTotal', participantId, delta })}
      >
        <ScoreInput
          value={entry.text}
          onChangeText={(text) => dispatch({ type: 'typeTotal', participantId, text })}
          placeholder="0"
          keyboardType={numberKeyboard(true)}
          label={tr.skyjo.totalLabel(entry.name)}
          hint={scoreHint(tr, { allowNegative: true, step })}
          widthPt={TOTAL_INPUT_WIDTH_PT}
          size="heading"
        />
      </ScoreStepper>
    </Column>
  );
}

function DoubledNote({ name }: Readonly<DoubledNoteProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <View
      style={{ paddingVertical: th.space.sm, paddingHorizontal: th.space.md, borderRadius: th.radius.control, backgroundColor: th.colors.loss.bg }}
    >
      <Body size="small" weight="bold" color={th.colors.loss.fg}>
        {tr.skyjo.doubled(name)}
      </Body>
    </View>
  );
}
