import React from 'react';
import { View } from 'react-native';
import type { Distance } from '@/domain/rulesets/mille-bornes/milleBornes';
import type { DistanceCard } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Tappable } from '@/ui/buttons/Tappable';

/** A side's distance cards, whose they are, and what laying one or starting over does. */
export interface DistanceRowProps {
  readonly sideName: string;
  readonly cards: readonly DistanceCard[];
  readonly onAdd: (distance: Distance) => void;
  readonly onReset: () => void;
}

interface DistanceButtonProps {
  readonly sideName: string;
  readonly card: DistanceCard;
  readonly onAdd: (distance: Distance) => void;
}

interface CountBadgeProps {
  readonly count: number;
}

interface ResetButtonProps {
  readonly sideName: string;
  readonly onPress: () => void;
}

/** From the large text tier, the five cards and the reset take two rows of this many, so « +200 » keeps one line (decision 0014). */
const PER_STACKED_ROW = 3;

/** The five distance cards a side lays one at a time, each with its count, and 0 to start over. */
export function DistanceRow({ sideName, cards, onAdd, onReset }: Readonly<DistanceRowProps>): React.JSX.Element {
  const isStacked = useTextScale() !== 'regular';
  const rows = isStacked ? [cards.slice(0, PER_STACKED_ROW), cards.slice(PER_STACKED_ROW)] : [cards];
  // The buttons of a row share it, an xs gap apart; the reset closes the last row.
  return (
    <Column gap="xs">
      {rows.map((row, i) => (
        <Row key={row[0]?.distance} gap="xs">
          {row.map((card) => (
            <DistanceButton key={card.distance} sideName={sideName} card={card} onAdd={onAdd} />
          ))}
          {i === rows.length - 1 ? <ResetButton sideName={sideName} onPress={onReset} /> : null}
        </Row>
      ))}
    </Column>
  );
}

function DistanceButton({ sideName, card, onAdd }: Readonly<DistanceButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      onPress={() => onAdd(card.distance)}
      disabled={!card.canLay}
      accessibilityRole="button"
      accessibilityLabel={tr.milleBornes.addKm(sideName, card.distance)}
      style={{
        flex: 1,
        minHeight: th.size.control,
        gap: th.space.xxs,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        borderWidth: 1,
        borderColor: th.colors.inputBorder,
        backgroundColor: th.colors.surface,
      }}
    >
      <Score size="body" numberOfLines={1}>{`+${card.distance}`}</Score>
      {card.count > 0 ? <CountBadge count={card.count} /> : null}
    </Tappable>
  );
}

function CountBadge({ count }: Readonly<CountBadgeProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View style={{ minWidth: th.size.iconMd, paddingHorizontal: th.space.xs, borderRadius: th.radius.pill, backgroundColor: th.colors.selected.bg }}>
      <Body size="caption" weight="bold" color={th.colors.selected.fg} style={{ textAlign: 'center' }}>{`×${count}`}</Body>
    </View>
  );
}

function ResetButton({ sideName, onPress }: Readonly<ResetButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tr.milleBornes.resetKm(sideName)}
      style={{
        flex: 1,
        minHeight: th.size.control,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        backgroundColor: th.colors.surfaceAlt,
      }}
    >
      <Score size="body">0</Score>
    </Tappable>
  );
}
