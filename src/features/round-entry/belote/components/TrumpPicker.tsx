import React from 'react';
import type { Trump } from '@/domain/rulesets/belote/belote';
import { useTrumpMark } from '@/features/round-entry/belote/hooks/useTrumpMark';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { isDark } from '@/theme/color';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Column } from '@/ui/layout/Column';
import { GridRows } from '@/ui/layout/GridRows';
import type { TextScale } from '@/ui/layout/useTextScale';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { lineHeightOf } from '@/ui/typography/textSize';

/** The trumps offered, the chosen one, and what picking one does. */
export interface TrumpPickerProps {
  readonly trumps: readonly Trump[];
  readonly value: Trump | undefined;
  readonly onChange: (trump: Trump) => void;
}

interface TrumpMarkProps {
  readonly trump: Trump;
  /** The ink of the chosen fill, which every mark takes when its trump is chosen. */
  readonly ink: string | undefined;
}

interface TrumpOptionProps {
  readonly trump: Trump;
  readonly isOn: boolean;
  readonly onChange: (trump: Trump) => void;
}

const RED_SUITS: readonly Trump[] = ['hearts', 'diamonds'];
// Hearts and diamonds stay red in every theme until chosen: dark red on light cards, light red on dark ones.
const SUIT_RED = '#C22F3D';
const SUIT_RED_ON_DARK = '#FF7A7A';

/** One trump among the suits, and sans atout and tout atout at Coinche. */
export function TrumpPicker({ trumps, value, onChange }: Readonly<TrumpPickerProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column accessibilityRole="radiogroup" accessibilityLabel={tr.belote.trump} gap="xs">
      <GridRows items={trumps} perRow={trumpsPerRow(trumps.length, useTextScale())} gap="xs">
        {(t) => <TrumpOption key={t} trump={t} isOn={value === t} onChange={onChange} />}
      </GridRows>
    </Column>
  );
}

/** All on one row until larger text cuts their names, then two even rows, then pairs (decision 0014): no trump is left alone. */
function trumpsPerRow(count: number, scale: TextScale): number {
  if (scale === 'regular') return count;
  return scale === 'large' ? Math.ceil(count / 2) : 2;
}

function TrumpOption({ trump, isOn, onChange }: Readonly<TrumpOptionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = optionFrame(th, isOn);
  const isSuitless = trump === 'noTrump' || trump === 'allTrump';
  return (
    <Pressable
      onPress={() => onChange(trump)}
      accessibilityRole="radio"
      accessibilityLabel={tr.belote.trumps[trump]}
      accessibilityState={{ checked: isOn }}
      style={{
        flex: 1,
        minHeight: th.size.control,
        gap: th.space.xxs,
        paddingHorizontal: th.space.xxs,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <TrumpMark trump={trump} ink={look.ink} />
      <Body size="footnote" weight="bold" muted color={look.ink} numberOfLines={1} adjustsFontSizeToFit>
        {isSuitless ? tr.belote.trumpShort[trump] : tr.belote.trumps[trump]}
      </Body>
    </Pressable>
  );
}

/** A suit's symbol in its colour, or SA / TA in the mono face; all in the chosen fill's ink once chosen. */
function TrumpMark({ trump, ink }: Readonly<TrumpMarkProps>): React.JSX.Element {
  const th = useTheme();
  const mark = useTrumpMark();
  // The line both marks sit on, a suit's own, so a suit and SA / TA line up across the row.
  const markLine = { lineHeight: lineHeightOf(th.type.headline, 'snug') };
  if (trump === 'noTrump' || trump === 'allTrump') {
    return (
      <Score size="lead" bold color={ink} style={markLine}>
        {mark(trump)}
      </Score>
    );
  }
  const red = isDark(th.colors.surface) ? SUIT_RED_ON_DARK : SUIT_RED;
  const suitInk = RED_SUITS.includes(trump) ? red : th.colors.text;
  // On the chosen fill the suit takes its ink: the red holds 4.5:1 on the fill in some themes only.
  return (
    <Body size="headline" weight="bold" color={ink ?? suitInk} style={markLine}>
      {mark(trump)}
    </Body>
  );
}
