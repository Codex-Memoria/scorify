import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Column } from '@/ui/layout/Column';
import { GridRows } from '@/ui/layout/GridRows';
import { StackingRow } from '@/ui/layout/StackingRow';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The choices sharing the row, the chosen one, and what picking one does. */
export interface RowChoicesProps<T extends string | number> {
  /** What the group is called, read by screen readers: the row's visible label. */
  readonly label: string;
  readonly choices: readonly RowChoice<T>[];
  /** None until one is picked. */
  readonly value: T | undefined;
  readonly onChange: (value: T) => void;
  /** Splits the choices into rows of this many, when one row would cut their labels. */
  readonly perRow?: number;
}

/** One choice of a row, and its label. */
export interface RowChoice<T extends string | number> {
  readonly value: T;
  readonly label: string;
  /** A second line, such as the trumps a handful needs. */
  readonly sub?: string;
}

interface RowChoiceButtonProps<T extends string | number> {
  readonly choice: RowChoice<T>;
  readonly isOn: boolean;
  readonly onChange: (value: T) => void;
}

/** One choice among a few that share a row: who took the petit au bout, the handful shown. */
export function RowChoices<T extends string | number>({ label, choices, value, onChange, perRow }: Readonly<RowChoicesProps<T>>): React.JSX.Element {
  const button = (c: RowChoice<T>) => <RowChoiceButton key={c.value} choice={c} isOn={value === c.value} onChange={onChange} />;
  const isStacked = useTextScale() === 'largest';
  if (perRow !== undefined && !isStacked) {
    return (
      <Column accessibilityRole="radiogroup" accessibilityLabel={label} gap="sm">
        <GridRows items={choices} perRow={perRow} gap="sm">
          {button}
        </GridRows>
      </Column>
    );
  }
  return (
    <StackingRow accessibilityRole="radiogroup" accessibilityLabel={label} gap="sm">
      {choices.map(button)}
    </StackingRow>
  );
}

function RowChoiceButton<T extends string | number>({ choice, isOn, onChange }: Readonly<RowChoiceButtonProps<T>>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, isOn);
  const isStacked = useTextScale() === 'largest';
  return (
    <Pressable
      onPress={() => onChange(choice.value)}
      accessibilityRole="radio"
      accessibilityState={{ checked: isOn }}
      style={{
        flex: isStacked ? undefined : 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: th.space.xs,
        paddingHorizontal: th.space.xxs,
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body size="small" weight={isOn ? 'bold' : 'medium'} color={look.ink} numberOfLines={1} adjustsFontSizeToFit>
        {choice.label}
      </Body>
      {choice.sub ? (
        <Body size="caption" muted color={look.ink} numberOfLines={1}>
          {choice.sub}
        </Body>
      ) : null}
    </Pressable>
  );
}
