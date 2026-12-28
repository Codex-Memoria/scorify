import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { ToggleTrack } from '@/ui/forms/ToggleTrack';
import { Body } from '@/ui/typography/Body';
import { Tappable } from '@/ui/buttons/Tappable';

/** A variant's name and whether it is on. */
export interface VariantToggleProps {
  readonly label: string;
  readonly value: boolean;
  readonly onChange: (value: boolean) => void;
}

/** A variant switched on or off by a tap anywhere on its line, its label on the left: one switch for a screen reader. */
export function VariantToggle({ label, value, onChange }: Readonly<VariantToggleProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Tappable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: th.space.md,
        minHeight: th.size.touch,
      }}
    >
      <Body size="body" weight="medium" style={{ flexShrink: 1 }}>
        {label}
      </Body>
      <ToggleTrack value={value} />
    </Tappable>
  );
}
