import React from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** Whether the badge is ticked. */
export interface CheckBadgeProps {
  readonly checked: boolean;
}

/** A round tick, filled in the theme's selected colours when checked and an empty ring otherwise, so the state never rests on colour alone. */
export function CheckBadge({ checked }: Readonly<CheckBadgeProps>): React.JSX.Element {
  const th = useTheme();
  const size = th.size.iconLg;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: checked ? th.colors.selected.bg : 'transparent',
        borderWidth: th.border.thick,
        borderColor: checked ? th.colors.selected.bg : th.colors.inputBorder,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Check size={th.size.iconSm} color={th.colors.selected.fg} strokeWidth={th.stroke.heavy} /> : null}
    </View>
  );
}
