import React from 'react';
import type { ViewStyle } from 'react-native';
import { View } from 'react-native';
import type { DartSlot } from '@/features/round-entry/darts/utils/visitView';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { tintedFrame } from '@/ui/forms/optionFrame';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The visit's three darts. */
export interface VisitSlotsProps {
  readonly slots: readonly DartSlot[];
}

interface SlotProps {
  readonly slot: DartSlot;
  /** One under another, each at its own height, rather than three sharing the width. */
  readonly stacked: boolean;
}

interface SlotLook {
  readonly frame: ViewStyle;
  readonly fg: string;
  readonly muted: string;
}

/** The darts thrown, then the one to throw outlined, then the ones after it faded. */
export function VisitSlots({ slots }: Readonly<VisitSlotsProps>): React.JSX.Element {
  // With large text the darts go one under another, as the sheet's other rows do: « fléchette » outgrows a third of the width from 1.9.
  const stacked = useTextScale() !== 'regular';
  const Slots = stacked ? Column : Row;
  return (
    <Slots gap="sm">
      {slots.map((slot, i) => (
        <Slot key={i} slot={slot} stacked={stacked} />
      ))}
    </Slots>
  );
}

function Slot({ slot, stacked }: Readonly<SlotProps>): React.JSX.Element {
  const th = useTheme();
  const look = slotLook(th, slot.state);
  return (
    <View
      accessible
      accessibilityLabel={slot.a11y}
      style={{
        flex: stacked ? undefined : 1,
        minHeight: th.size.touch,
        paddingVertical: th.space.xs,
        borderRadius: th.radius.control,
        alignItems: 'center',
        justifyContent: 'center',
        ...look.frame,
      }}
    >
      <Score size="lead" color={look.fg}>
        {slot.text}
      </Score>
      <Body size="footnote" weight="bold" color={look.muted}>
        {slot.detail}
      </Body>
    </View>
  );
}

function slotLook(th: Theme, state: DartSlot['state']): SlotLook {
  const { colors } = th;
  if (state === 'thrown') return { frame: { backgroundColor: colors.selected.bg }, fg: colors.selected.fg, muted: colors.selected.fg };
  // On the position tint, muted text falls under 4.5:1 in some themes (Pixel 4.14).
  if (state === 'current') return { frame: tintedFrame(th, true), fg: colors.text, muted: colors.text };
  return { frame: { backgroundColor: colors.surfaceAlt }, fg: colors.textMuted, muted: colors.textMuted };
}
