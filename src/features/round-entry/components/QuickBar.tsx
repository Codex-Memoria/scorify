import React from 'react';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { pressShadow } from '@/ui/buttons/pressShadow';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Score } from '@/ui/typography/Score';

/** The steps a quick bar offers, smallest first, whose score they add to (a player, a team or a side) and what a press does. */
export interface QuickBarProps {
  /** Whole numbers, or halves: a half is written as `halfPoints`, as the Tarot counts them. */
  readonly steps: readonly number[];
  readonly name: string;
  readonly onAdd: (delta: number) => void;
}

/** Beyond three steps, both ways in one row leave less than three digits' width to each. */
const MOST_STEPS_IN_A_ROW = 3;

interface QuickStepProps {
  readonly delta: number;
  readonly name: string;
  readonly onAdd: (delta: number) => void;
  /** The first addition, set apart from the subtractions before it. */
  readonly opensPlus: boolean;
}

/**
 * Shortcuts under a score field: the steps as subtractions, largest first, then as additions (−10 −5 | +5 +10);
 * a row each from the large text tier on (decision 0014), or when there are too many steps for one.
 */
export function QuickBar({ steps, name, onAdd }: Readonly<QuickBarProps>): React.JSX.Element {
  const isLarge = useTextScale() !== 'regular';
  const stacked = isLarge || steps.length > MOST_STEPS_IN_A_ROW;
  const subtractions = [...steps].reverse().map((s) => -s);
  const rows = stacked ? [subtractions, [...steps]] : [[...subtractions, ...steps]];
  return (
    <Column gap="xs">
      {rows.map((deltas) => (
        <Row key={deltas.join()} gap="xs">
          {deltas.map((delta) => (
            <QuickStep key={delta} delta={delta} name={name} onAdd={onAdd} opensPlus={!stacked && delta === steps[0]} />
          ))}
        </Row>
      ))}
    </Column>
  );
}

function QuickStep({ delta, name, onAdd, opensPlus }: Readonly<QuickStepProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const plus = delta > 0;
  const look = plus ? th.colors.gain : th.colors.loss;
  const size = Math.abs(delta);
  // `score` keeps the thousands separator of whole steps; only `halfPoints` writes the language's decimal mark.
  const amount = Number.isInteger(size) ? tr.format.score(size) : tr.format.halfPoints(size);
  return (
    <Pressable
      onPress={() => onAdd(delta)}
      accessibilityRole="button"
      accessibilityLabel={(plus ? tr.round.plus : tr.round.minus)(amount, name)}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: th.size.control,
        marginLeft: opensPlus ? th.space.sm : 0,
        borderRadius: th.radius.controlLarge,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: look.bg,
        borderWidth: 1,
        borderColor: look.border,
        ...pressShadow(th.shadow.button, pressed),
      })}
    >
      <Score size="body" bold color={look.fg} numberOfLines={1} style={{ paddingHorizontal: th.space.xxs }}>
        {plus ? '+' : '−'}
        {amount}
      </Score>
    </Pressable>
  );
}
