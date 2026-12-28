import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Body } from '@/ui/typography/Body';

/** A role pill's label, whose seat it is for, and whether the role is taken. */
export interface BandButtonProps {
  readonly label: string;
  /** The seat's name, which a screen reader says before the label. */
  readonly name: string;
  readonly isOn: boolean;
  readonly onPress: () => void;
}

/**
 * A pill on a seat's colour band that marks its role (« Prend ? », « A fini ? »), filled once chosen;
 * one radio of the choice its screen groups and names.
 */
export function BandButton({ label, name, isOn, onPress }: Readonly<BandButtonProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={`${name}, ${label}`}
      accessibilityState={{ checked: isOn }}
      style={{
        minHeight: th.size.touch,
        paddingHorizontal: th.space.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.pill,
        borderWidth: 1,
        borderColor: isOn ? th.colors.selected.bg : th.colors.outline,
        backgroundColor: isOn ? th.colors.selected.bg : th.colors.surface,
      }}
    >
      <Body size="small" weight="bold" color={isOn ? th.colors.selected.fg : th.colors.text}>
        {label}
      </Body>
    </Pressable>
  );
}
