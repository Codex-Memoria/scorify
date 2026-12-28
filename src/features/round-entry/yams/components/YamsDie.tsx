import React from 'react';
import { View } from 'react-native';
import type { DieFace } from '@/domain/rulesets/yams/yams';
import { useTheme } from '@/theme/ThemeProvider';

/** The face the die shows. */
export interface YamsDieProps {
  readonly face: DieFace;
}

/** Pip centres on a die face, in percent of its side. */
const PIPS: Record<DieFace, readonly (readonly [number, number])[]> = {
  1: [[50, 50]],
  2: [
    [27, 27],
    [73, 73],
  ],
  3: [
    [27, 27],
    [50, 50],
    [73, 73],
  ],
  4: [
    [27, 27],
    [73, 27],
    [27, 73],
    [73, 73],
  ],
  5: [
    [27, 27],
    [73, 27],
    [50, 50],
    [27, 73],
    [73, 73],
  ],
  6: [
    [27, 27],
    [73, 27],
    [27, 50],
    [73, 50],
    [27, 73],
    [73, 73],
  ],
};
/** The die is drawn at the size of the box name beside it; its pips and corner in proportion. */
const DIE_SIZE_PT = 18;
const PIP_SIZE_PT = 4;
const DIE_CORNER_PT = 4;
/** The die's 1-pt outline on each side, which the pips are placed inside. */
const INNER_SIZE_PT = DIE_SIZE_PT - 2;

/** The small die drawn next to an upper box. */
export function YamsDie({ face }: Readonly<YamsDieProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        width: DIE_SIZE_PT,
        height: DIE_SIZE_PT,
        borderRadius: DIE_CORNER_PT,
        borderWidth: 1,
        borderColor: th.colors.text,
        backgroundColor: th.colors.surface,
      }}
    >
      {PIPS[face].map(([x, y]) => (
        <View
          key={`${x}-${y}`}
          style={{
            position: 'absolute',
            left: (x / 100) * INNER_SIZE_PT - PIP_SIZE_PT / 2,
            top: (y / 100) * INNER_SIZE_PT - PIP_SIZE_PT / 2,
            width: PIP_SIZE_PT,
            height: PIP_SIZE_PT,
            borderRadius: PIP_SIZE_PT / 2,
            backgroundColor: th.colors.text,
          }}
        />
      ))}
    </View>
  );
}
