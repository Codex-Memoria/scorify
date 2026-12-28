import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { ToggleTrack } from './ToggleTrack';

/** A switch's state and what it turns on, as a screen reader says it. */
export interface ToggleProps {
  readonly value: boolean;
  readonly onChange: (v: boolean) => void;
  readonly label: string;
  /** What the switch does, read after its label: the explanation shown beside it. */
  readonly hint?: string | undefined;
}

/** An on/off switch in the theme's selection colour. */
export function Toggle({ value, onChange, label, hint }: Readonly<ToggleProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      hitSlop={th.space.md}
    >
      <ToggleTrack value={value} />
    </Pressable>
  );
}
