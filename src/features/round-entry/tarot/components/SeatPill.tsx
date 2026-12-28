import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Body } from '@/ui/typography/Body';

/** A part's label, what a screen reader says, and whether the seat holds it. */
export interface SeatPillProps {
  readonly label: string;
  readonly a11yLabel: string;
  readonly isOn: boolean;
  readonly disabled?: boolean;
  readonly onPress: () => void;
}

/** Keeps « Prend » and « Appelé » the same width, so the pills line up from one line to the next. */
const MIN_WIDTH_PT = 76;

/** A pill on a player's line that gives them their part: « Prend », « Appelé »; a radio of the line's group. */
export function SeatPill({ label, a11yLabel, isOn, disabled = false, onPress }: Readonly<SeatPillProps>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, isOn);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ checked: isOn }}
      style={{
        minHeight: th.size.touch,
        minWidth: MIN_WIDTH_PT,
        paddingHorizontal: th.space.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.pill,
        ...look.frame,
        opacity: disabled ? th.opacity.disabled : 1,
      }}
    >
      <Body size="body" weight="bold" color={look.ink}>
        {label}
      </Body>
    </Pressable>
  );
}
