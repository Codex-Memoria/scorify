import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { SettingRow } from './SettingRow';
import { ToggleTrack } from './ToggleTrack';

/** A setting's title, its explanation, its state, and whether it ends its card. */
export interface ToggleRowProps {
  readonly title: string;
  readonly sub?: string | undefined;
  readonly value: boolean;
  readonly onChange: (on: boolean) => void;
  readonly last?: boolean;
}

/**
 * A settings row turned on or off by a tap anywhere on it. It is the switch for a screen reader,
 * which says its title once and its explanation as the hint, rather than the title twice.
 */
export function ToggleRow({ title, sub, value, onChange, last = false }: Readonly<ToggleRowProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={sub}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => ({ opacity: pressed ? th.opacity.pressed : 1 })}
    >
      <SettingRow title={title} sub={sub} last={last}>
        <ToggleTrack value={value} />
      </SettingRow>
    </Pressable>
  );
}
