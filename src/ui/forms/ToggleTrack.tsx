import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** What a switch's track shows: its state, for a switch whose control is a larger element (ToggleRow). */
export interface ToggleTrackProps {
  readonly value: boolean;
}

/** The switch keeps the proportions of the iOS one; its hit slop reaches the touch target. */
const TRACK = { widthPt: 44, heightPt: 26 } as const;
const KNOB_PT = 20;
/** The knob is centred across the track, and as far from its ends. */
const KNOB_INSET_PT = (TRACK.heightPt - KNOB_PT) / 2;

/** The switch's track and knob, drawn only: the element around it is the control. */
export function ToggleTrack({ value }: Readonly<ToggleTrackProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        width: TRACK.widthPt,
        height: TRACK.heightPt,
        borderRadius: th.radius.pill,
        backgroundColor: value ? th.colors.selected.bg : th.colors.inputBorder,
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: KNOB_PT,
          height: KNOB_PT,
          borderRadius: th.radius.pill,
          backgroundColor: th.colors.switchKnob,
          marginLeft: value ? TRACK.widthPt - KNOB_PT - KNOB_INSET_PT : KNOB_INSET_PT,
        }}
      />
    </View>
  );
}
