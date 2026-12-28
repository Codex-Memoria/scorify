import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Body } from '@/ui/typography/Body';

/** An option's label, its explanation, whether it is on, and what a press does. */
export interface OptionSwitchProps {
  readonly label: string;
  /** What turning it on does, under the label and read as the hint after it. */
  readonly sub?: string | undefined;
  readonly isOn: boolean;
  readonly onPress: () => void;
}

/** An option of a sheet turned on or off, filled while it is on like every chosen option:
 * the half point of a Tarot deal, a tie in a finish order, « Sans atout ». */
export function OptionSwitch({ label, sub, isOn, onPress }: Readonly<OptionSwitchProps>): React.JSX.Element {
  const th = useTheme();
  const look = optionFrame(th, isOn);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={sub}
      accessibilityState={{ checked: isOn }}
      style={{
        minHeight: th.size.touch,
        justifyContent: 'center',
        gap: th.space.xxs,
        paddingVertical: th.space.sm,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body size="body" weight={isOn ? 'bold' : 'medium'} color={look.ink}>
        {label}
      </Body>
      {sub ? (
        <Body size="small" muted color={look.ink}>
          {sub}
        </Body>
      ) : null}
    </Pressable>
  );
}
