import React from 'react';
import { View } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Body } from '@/ui/typography/Body';

/** What a chip says, what a screen reader calls its removal, and what removing it does. */
export interface RemovableChipProps {
  readonly label: string;
  readonly accessibilityLabel: string;
  readonly onRemove: () => void;
}

/** A filter in force, drawn as a chosen option with a cross, which lifts it with one tap. */
export function RemovableChip({ label, accessibilityLabel, onRemove }: Readonly<RemovableChipProps>): React.JSX.Element {
  const th = useTheme();
  const { bg, fg } = th.colors.selected;
  // The pressable is the 48 pt target itself: hit slop would stop at the bounds of the row of chips.
  return (
    <Tappable
      onPress={onRemove}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{ minHeight: th.size.touch, justifyContent: 'center' }}
    >
      <View
        style={{
          minHeight: th.size.controlSm,
          flexDirection: 'row',
          alignItems: 'center',
          gap: th.space.sm,
          paddingHorizontal: th.space.lg,
          borderRadius: th.radius.pill,
          backgroundColor: bg,
        }}
      >
        <Body size="small" weight="semi" color={fg} style={{ flexShrink: 1 }}>
          {label}
        </Body>
        <X size={th.size.iconSm} color={fg} strokeWidth={th.stroke.bold} />
      </View>
    </Tappable>
  );
}
