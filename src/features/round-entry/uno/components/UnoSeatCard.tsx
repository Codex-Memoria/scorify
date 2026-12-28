import React from 'react';
import { View } from 'react-native';
import { BandButton } from '@/features/round-entry/components/BandButton';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import { SeatScoreFooter } from '@/features/round-entry/components/SeatScoreFooter';
import type { FlipSide, UnoCard, UnoCardValue, UnoScoring } from '@/domain/rulesets/uno/uno';
import { CardButton } from '@/features/round-entry/uno/components/CardButton';
import { HandFan } from '@/features/round-entry/uno/components/HandFan';
import { useCardName } from '@/features/round-entry/uno/hooks/useCardName';
import type { UnoSeat } from '@/features/round-entry/uno/hooks/useUnoSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { FELT, ON_FELT } from '@/ui/feltColors';
import { GridRows } from '@/ui/layout/GridRows';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';

/** A player's hand, how the round is scored, the deck in play, and what the card's controls do. */
export interface UnoSeatCardProps {
  readonly entry: UnoSeat;
  readonly scoring: UnoScoring;
  /** The Uno Flip side in play; undefined for plain Uno. */
  readonly side?: FlipSide | undefined;
  readonly deck: readonly UnoCardValue[];
  readonly onPickOut: () => void;
  readonly onAdd: (card: UnoCard) => void;
  readonly onRemove: (index: number) => void;
}

interface FinishedButtonProps {
  readonly entry: UnoSeat;
  readonly onPickOut: () => void;
}

type HandEntryProps = Omit<UnoSeatCardProps, 'scoring' | 'onPickOut'>;

interface CardPickerProps {
  readonly who: string;
  readonly values: readonly UnoCardValue[];
  readonly perRow: number;
  readonly side?: FlipSide | undefined;
  readonly onAdd: (card: UnoCard) => void;
}

/** Close to a card's height, so the row keeps its height while the hand is empty. */
const HAND_MIN_HEIGHT_PT = 58;
/** Digits are picked five to a row, the bigger action and wild cards three to a row. */
const NUMBERS_PER_ROW = 5;
const ACTIONS_PER_ROW = 3;

/** A player's card: « A fini ? » in the band, the hand to fill unless they went out, and their score below. */
export function UnoSeatCard({ entry, scoring, onPickOut, ...hand }: Readonly<UnoSeatCardProps>): React.JSX.Element {
  // The player who went out in an own-hand round has nothing to enter: no body at all, so the card stays compact.
  const hasBody = !entry.hasGoneOut || scoring === 'winnerTakesAll';
  return (
    <SeatCard
      name={entry.name}
      seat={entry.seat}
      // The slot is given the band's ink; the button ignores it and draws on the surface.
      renderTrailing={() => <FinishedButton entry={entry} onPickOut={onPickOut} />}
      footer={<SeatScoreFooter text={entry.summary} score={entry.score} />}
    >
      {hasBody ? <SeatBody entry={entry} {...hand} /> : null}
    </SeatCard>
  );
}

function FinishedButton({ entry, onPickOut }: Readonly<FinishedButtonProps>): React.JSX.Element {
  const tr = useT();
  const label = entry.hasGoneOut ? tr.uno.finished : tr.uno.finishedAsk;
  return <BandButton label={label} name={entry.name} isOn={entry.hasGoneOut} onPress={onPickOut} />;
}

function SeatBody({ entry, ...hand }: Readonly<HandEntryProps>): React.JSX.Element {
  const tr = useT();
  if (entry.hasGoneOut) {
    return (
      <Row align="center" gap="md">
        <Body weight="bold" style={{ flex: 1 }}>
          {tr.uno.takesAll}
        </Body>
        <Score size="headline">{String(entry.score ?? 0)}</Score>
      </Row>
    );
  }
  return <HandEntry entry={entry} {...hand} />;
}

function HandEntry({ entry, side, deck, onAdd, onRemove }: Readonly<HandEntryProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const cardName = useCardName();
  const ink = side ? ON_FELT : th.colors.textMuted;
  return (
    <>
      <View
        style={[
          { flexDirection: 'row', alignItems: 'center', gap: th.space.md, minHeight: HAND_MIN_HEIGHT_PT },
          // Uno Flip lays the hand on felt, as on the card table.
          side ? { paddingVertical: th.space.sm, paddingHorizontal: th.space.md, borderRadius: th.radius.card, backgroundColor: FELT } : null,
        ]}
      >
        <Label color={ink}>{tr.uno.hand}</Label>
        <View style={{ flex: 1 }}>
          {entry.hand.length === 0 ? (
            <Body size="small" color={ink}>
              {tr.uno.tapCards}
            </Body>
          ) : (
            <HandFan
              cards={entry.hand}
              deck={deck}
              side={side}
              labelOf={(card) => tr.uno.removeCard(cardName(card), entry.name)}
              onRemove={onRemove}
            />
          )}
        </View>
        <Score size="title" color={side ? ON_FELT : th.colors.text}>
          {String(entry.pointsInHand)}
        </Score>
      </View>
      <CardPicker who={entry.name} values={deck.filter((v) => v.kind === 'number')} perRow={NUMBERS_PER_ROW} side={side} onAdd={onAdd} />
      <CardPicker who={entry.name} values={deck.filter((v) => v.kind !== 'number')} perRow={ACTIONS_PER_ROW} side={side} onAdd={onAdd} />
    </>
  );
}

function CardPicker({ who, values, perRow, side, onAdd }: Readonly<CardPickerProps>): React.JSX.Element {
  const tr = useT();
  const cardName = useCardName();
  return (
    <GridRows items={values} perRow={perRow} gap="sm">
      {(v) => <CardButton key={String(v.card)} value={v} side={side} label={tr.uno.addCard(cardName(v.card), who)} onPress={() => onAdd(v.card)} />}
    </GridRows>
  );
}
