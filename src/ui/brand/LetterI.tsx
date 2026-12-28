import React from 'react';
import { View } from 'react-native';
import { decorative } from '@/ui/decorative';
import type { SymbolPalette } from './symbolGeometry';

/** The size of the lettering the « i » stands in, and the symbol's colours it shares. */
export interface LetterIProps {
  readonly sizePt: number;
  readonly palette: SymbolPalette;
}

/**
 * The « i » in em of the lettering: a stem a little under the cap height, a dot above it, and room either
 * side, wider after it than before so the bar of the « f » stays clear of the stem.
 */
const I_EM = { stemWidth: 0.17, stemHeight: 0.528, stemRadius: 0.07, dot: 0.17, dotGap: 0.045, spaceBefore: 0.08, spaceAfter: 0.13 } as const;

/** The name's « i » in the symbol's palette: a teal stem under a gold dot; inline, so its foot rests on the baseline. */
export function LetterI({ sizePt, palette }: Readonly<LetterIProps>): React.JSX.Element {
  const em = (ratio: number): number => ratio * sizePt;

  return (
    <View
      {...decorative}
      style={{
        justifyContent: 'space-between',
        width: em(I_EM.stemWidth),
        height: em(I_EM.stemHeight + I_EM.dotGap + I_EM.dot),
        marginStart: em(I_EM.spaceBefore),
        marginEnd: em(I_EM.spaceAfter),
      }}
    >
      <View style={{ height: em(I_EM.dot), borderRadius: em(I_EM.dot) / 2, backgroundColor: palette.gold }} />
      <View
        style={{
          height: em(I_EM.stemHeight),
          borderTopLeftRadius: em(I_EM.stemRadius),
          borderTopRightRadius: em(I_EM.stemRadius),
          backgroundColor: palette.teal,
        }}
      />
    </View>
  );
}
