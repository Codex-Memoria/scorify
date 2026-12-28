import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useSplitDrag } from '@/features/round-entry/belote/hooks/useSplitDrag';

/** The share between two sides, its colours, and what screen readers say. */
export interface SplitSliderProps {
  readonly value: number;
  readonly total: number;
  readonly onChange: (value: number) => void;
  readonly leftColor: string;
  readonly rightColor: string;
  readonly label: string;
  /** What screen readers say for the value (« Nous 90, Eux 72 »). */
  readonly valueText: string;
  readonly disabled?: boolean;
}

/** The round thumb and the bar it rides, drawn larger than the bar so a finger finds it. */
const THUMB_PT = 26;
const BAR_HEIGHT_PT = 14;

/**
 * A total shared between two sides on one bar, the left share dragged into place or stepped by
 * screen readers (useSplitDrag). The bar's children ignore touches, so positions are read against it.
 */
export function SplitSlider({
  value,
  total,
  onChange,
  leftColor,
  rightColor,
  label,
  valueText,
  disabled = false,
}: Readonly<SplitSliderProps>): React.JSX.Element {
  const th = useTheme();
  const drag = useSplitDrag({ value, total, disabled, onChange });
  const share = `${(Math.min(total, Math.max(0, value)) / total) * 100}%` as const;

  return (
    <View
      {...drag}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: value, text: valueText }}
      accessibilityState={{ disabled }}
      accessibilityActions={disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }]}
      style={{ height: th.size.touch, justifyContent: 'center', opacity: disabled ? th.opacity.disabled : 1 }}
    >
      <View pointerEvents="none" style={{ flexDirection: 'row', height: BAR_HEIGHT_PT, borderRadius: th.radius.pill, overflow: 'hidden' }}>
        <View style={{ width: share, backgroundColor: leftColor }} />
        <View style={{ flex: 1, backgroundColor: rightColor }} />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: share,
          marginLeft: -THUMB_PT / 2,
          width: THUMB_PT,
          height: THUMB_PT,
          borderRadius: THUMB_PT / 2,
          borderWidth: th.border.thick,
          borderColor: th.colors.text,
          backgroundColor: th.colors.surface,
          boxShadow: th.shadow.button,
        }}
      />
    </View>
  );
}
