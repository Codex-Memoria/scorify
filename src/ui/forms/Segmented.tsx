import React, { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { useWindowDimensions, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Pressable } from '@/ui/buttons/Pressable';
import { Body } from '@/ui/typography/Body';
import { fitsInRow } from '@/ui/forms/segmentRow';
import type { Tone } from '@/ui/layout/tone';

/** The options of a segmented control, the chosen one and where it sits. */
export interface SegmentedProps<T extends string> {
  /** The group's name for screen readers, which a radio group needs. */
  readonly label: string;
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (v: T) => void;
  /** `hero` sits on the dark header band, `surface` (default) on a card, a sheet or the page. */
  readonly tone?: Extract<Tone, 'hero' | 'surface'>;
  /** One option under another at every text size; otherwise only once a label would not hold on one line. */
  readonly stacked?: boolean;
}

interface StackingInput {
  readonly labels: readonly string[];
  readonly look: Theme['segment']['surface'];
  readonly stacked: boolean;
}

interface Stacking {
  readonly isStacked: boolean;
  readonly onLayout: (event: LayoutChangeEvent) => void;
}

/** One option of a segmented control. */
export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  /** What choosing it means, under its label: the options then go one under another, read from their start. */
  readonly hint?: string;
}

interface SegmentProps {
  readonly option: SegmentedOption<string>;
  readonly look: Theme['segment']['surface'];
  readonly on: boolean;
  readonly isStacked: boolean;
  readonly onPress: () => void;
}

/** A row of exclusive options, announced as a radio group, drawn by the theme's segment look (decision 0005). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = 'surface',
  stacked = false,
}: Readonly<SegmentedProps<T>>): React.JSX.Element {
  const th = useTheme();
  const look = th.segment[tone];
  const { isStacked, onLayout } = useStacking({
    labels: options.map((o) => o.label),
    look,
    stacked: stacked || options.some((o) => o.hint !== undefined),
  });
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={onLayout}
      style={{ flexDirection: isStacked ? 'column' : 'row', backgroundColor: look.track, borderRadius: look.radius, padding: look.padding }}
    >
      {options.map((o) => (
        <Segment key={o.value} option={o} look={look} on={o.value === value} isStacked={isStacked} onPress={() => onChange(o.value)} />
      ))}
    </View>
  );
}

function Segment({ option, look, on, isStacked, onPress }: Readonly<SegmentProps>): React.JSX.Element {
  const th = useTheme();
  const { label, hint } = option;
  const color = on ? look.on.fg : look.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: on }}
      hitSlop={{ top: look.padding, bottom: look.padding }}
      style={[
        {
          flex: isStacked ? undefined : 1,
          // The track is a touch target high: each option fills it but its padding, which the slop covers. A slop past
          // the track would not count, a touch never reaching outside its parent's bounds.
          minHeight: th.size.touch - 2 * look.padding,
          borderRadius: look.itemRadius,
          backgroundColor: on ? look.on.bg : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: on ? look.on.shadow : undefined,
        },
        hint === undefined ? undefined : { alignItems: 'flex-start', paddingHorizontal: th.space.md, paddingVertical: th.space.sm },
      ]}
    >
      <Body size={look.fontSize} weight={on ? 'heavy' : 'semi'} color={color} style={{ textAlign: hint === undefined ? 'center' : 'auto' }}>
        {label}
      </Body>
      {hint === undefined ? null : (
        <Body size="footnote" color={color}>
          {hint}
        </Body>
      )}
    </Pressable>
  );
}

/** Whether the options go one under another: asked to, or because a label would not hold on one line in the track's width. */
function useStacking({ labels, look, stacked }: Readonly<StackingInput>): Stacking {
  const th = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const [trackWidthPt, setTrackWidthPt] = useState<number>();
  // Until it is laid out, the control is taken to sit in a card of the page, the narrowest place it has.
  const widthPt = (trackWidthPt ?? width - 2 * (th.space.xl + th.space.lg)) - 2 * look.padding;

  return {
    isStacked: stacked || !fitsInRow(labels, { widthPt, fontSizePt: th.type[look.fontSize], fontScale }),
    onLayout: (event) => setTrackWidthPt(event.nativeEvent.layout.width),
  };
}
