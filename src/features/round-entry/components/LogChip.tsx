import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Body } from '@/ui/typography/Body';

/** What a chip of a sheet's history shows, in whose colour, and what a screen reader says of it. */
export interface LogChipProps {
  readonly text: string;
  /** The colour of the side that scored or won the set. */
  readonly color: number;
  /** Said in place of the text; without it the chip is silent, and the log around it says what it shows. */
  readonly accessibilityLabel?: string;
}

/** Just tall enough for one 12-pt letter, so a long match still fits in a few lines; larger text grows the chip. */
const CHIP_SIZE_PT = 24;

/** A coloured chip of a sheet's history: a goal, a finished set, a mène. */
export function LogChip({ text, color, accessibilityLabel }: Readonly<LogChipProps>): React.JSX.Element {
  const th = useTheme();
  const band = playerColor(th, color);
  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
      style={{
        minWidth: CHIP_SIZE_PT,
        minHeight: CHIP_SIZE_PT,
        paddingHorizontal: th.space.sm,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.pill,
        backgroundColor: band.bg,
      }}
    >
      <Body size="footnote" weight="bold" color={band.fg}>
        {text}
      </Body>
    </View>
  );
}
